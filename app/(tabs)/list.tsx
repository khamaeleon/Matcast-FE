import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { ListAdSlot } from '../../src/components/AdSlot';
import { Chip } from '../../src/components/Chip';
import { EmptyBowl } from '../../src/components/EmptyBowl';
import { EmptyResults } from '../../src/components/EmptyResults';
import { PlaceCard } from '../../src/components/PlaceRow';
import { showOnMap } from '../../src/lib/nav';
import { ScreenSkeleton } from '../../src/components/Skeleton';
import { ScreenTitle } from '../../src/components/ScreenTitle';
import { SearchBar } from '../../src/components/SearchBar';
import { withAds } from '../../src/lib/ads';
import { filterPlaces, relaxSuggestions, sortPlaces, type PlaceSort } from '../../src/lib/filter';
import { distanceMeters, formatDistance } from '../../src/lib/geo';
import { hasMore, pageOf } from '../../src/lib/paging';
import { useAdsStore } from '../../src/store/ads';
import { useLocationStore } from '../../src/store/location';
import { usePlacesStore } from '../../src/store/places';
import { font, GUTTER, useTheme } from '../../src/theme';
import { TAB_BAR_HEIGHT } from '../../src/components/FloatingTabBar';

/** 화면에 보이는 마지막 줄에서 이만큼 아래의 광고까지 미리 받는다 */
const AD_AHEAD = 5;

/** 목록 탭: 검색, 가까운 순 / 최신 회차 순. 20개씩 보여 주고 끝까지 내리면 다음 20개를 붙인다. */
export default function ListScreen() {
  const t = useTheme();
  const { places, status, load } = usePlacesStore();
  const me = useLocationStore((s) => s.me);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<PlaceSort>('distance');

  const rows = useMemo(() => sortPlaces(filterPlaces(places, { query }), sort, me), [places, query, sort, me]);

  // 검색어·정렬·데이터가 바뀌면 첫 페이지부터 다시
  const [page, setPage] = useState(1);
  const listRef = useRef<FlatList>(null);
  useEffect(() => {
    setPage(1);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [places, query, sort]);
  const shown = useMemo(() => pageOf(rows, page), [rows, page]);
  const more = hasMore(rows, page);
  const showAds = useAdsStore((s) => s.settings.list.enabled);
  const items = useMemo(() => withAds(shown, showAds), [shown, showAds]);
  // 지금까지 내려온 곳. 광고는 곧 보일 차례에만 요청한다
  const [reached, setReached] = useState(0);
  const onViewable = useRef(({ viewableItems }: { viewableItems: { index?: number | null }[] }) => {
    const last = Math.max(0, ...viewableItems.map((v) => v.index ?? 0));
    setReached((n) => Math.max(n, last));
  }).current;
  // 목록이 처음 보일 때 화면에 있는 카드만 차례로 떠오른다(스크롤·정렬·탭 복귀 때는 바로)
  const entered = useRef(false);
  const hasRows = rows.length > 0;
  useEffect(() => {
    if (!hasRows) return;
    const id = setTimeout(() => { entered.current = true; }, 100);
    return () => clearTimeout(id);
  }, [hasRows]);

  if ((status === 'idle' || status === 'loading') && !places.length) return <ScreenSkeleton variant="list" />;

  return (
    <View style={[styles.root, { backgroundColor: t.bg, paddingTop: 12 }]}>
      <View style={styles.head}>
        <ScreenTitle sub={me ? (sort === 'distance' ? `지금 위치에서 가까운 순, ${rows.length.toLocaleString()}곳` : `최신 회차 순, ${rows.length.toLocaleString()}곳`) : `위치를 켜면 가까운 순으로 보여 드려요, ${rows.length.toLocaleString()}곳`}>어디로 갈까요</ScreenTitle>
        <SearchBar value={query} onChange={setQuery} />
        <View style={styles.chips}>
          <Chip label="가까운 순" on={sort === 'distance'} onPress={() => setSort('distance')} />
          <Chip label="최신 회차 순" on={sort === 'recent'} onPress={() => setSort('recent')} />
        </View>
      </View>
      <FlatList
        ref={listRef}
        data={items}
        keyExtractor={(r) => (r.kind === 'ad' ? `ad-${r.slot}` : String(r.place.id))}
        onViewableItemsChanged={onViewable}
        // 켜 두면(안드로이드 기본) 화면 밖에서 미리 받은 광고의 이미지가 비어 나온다
        removeClippedSubviews={false}
        onEndReached={() => more && setPage((n) => n + 1)}
        onEndReachedThreshold={0.6}
        ListFooterComponent={
          more ? (
            <View style={styles.footer}>
              <ActivityIndicator color={t.sub} />
              <Text style={[styles.meta, { color: t.sub }]}>다음 20곳 불러오는 중 · {shown.length}/{rows.length}</Text>
            </View>
          ) : rows.length > 20 ? (
            <Text style={[styles.meta, styles.footer, { color: t.sub }]}>모두 {rows.length}곳을 봤어요</Text>
          ) : undefined
        }
        contentContainerStyle={styles.list}
        refreshing={status === 'loading'}
        onRefresh={load}
        renderItem={({ item, index }) => (item.kind === 'ad' ? <ListAdSlot slot={item.slot} near={index <= reached + AD_AHEAD} /> : (
          <PlaceCard place={item.place} distance={me ? formatDistance(distanceMeters(me, item.place)) : null} onPress={() => showOnMap(item.place.id)}
            big={index === 0} rise={!entered.current && index < 5 ? index : undefined} />
        ))}
        ListEmptyComponent={
          status === 'error' ? (
            <EmptyBowl title="맛집 정보를 불러오지 못했어요" sub="인터넷 연결을 확인하고 다시 시도해 주세요" action={{ label: '다시 시도', onPress: load }} />
          ) : (
            <EmptyResults
              title={query.trim() ? `‘${query.trim()}’ 맞는 가게가 없어요` : '가게가 없어요'}
              suggestions={relaxSuggestions(places, { query })}
              onApply={(f) => setQuery(f.query ?? '')}
            />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  head: { paddingHorizontal: GUTTER, gap: 14, paddingBottom: 12, paddingTop: 8 },
  chips: { flexDirection: 'row', gap: 8 },
  meta: { fontSize: font.small },
  list: { paddingHorizontal: GUTTER, paddingTop: 4, paddingBottom: 24 + TAB_BAR_HEIGHT },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, paddingVertical: 18, textAlign: 'center' },
});
