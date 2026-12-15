import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { Chip } from '../../src/components/Chip';
import { EmptyResults } from '../../src/components/EmptyResults';
import { PlaceRow } from '../../src/components/PlaceRow';
import { showOnMap } from '../../src/lib/nav';
import { ScreenSkeleton } from '../../src/components/Skeleton';
import { ScreenTitle } from '../../src/components/ScreenTitle';
import { SearchBar } from '../../src/components/SearchBar';
import { filterPlaces, relaxSuggestions, sortPlaces, type PlaceSort } from '../../src/lib/filter';
import { distanceMeters, formatDistance } from '../../src/lib/geo';
import { hasMore, pageOf } from '../../src/lib/paging';
import { useLocationStore } from '../../src/store/location';
import { usePlacesStore } from '../../src/store/places';
import { font, useTheme } from '../../src/theme';
import { TAB_BAR_HEIGHT } from '../../src/components/FloatingTabBar';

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
        data={shown}
        keyExtractor={(p) => String(p.id)}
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
        renderItem={({ item }) => <PlaceRow place={item} distance={me ? formatDistance(distanceMeters(me, item)) : null} onPress={() => showOnMap(item.id)} card />}
        ListEmptyComponent={
          status === 'error' ? (
            <Text style={[styles.empty, { color: t.sub }]}>맛집 정보를 불러오지 못했어요. 당겨서 다시 시도해 주세요.</Text>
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
  head: { paddingHorizontal: 18, gap: 14, paddingBottom: 12, paddingTop: 8 },
  chips: { flexDirection: 'row', gap: 8 },
  meta: { fontSize: font.small },
  list: { paddingHorizontal: 18, paddingBottom: 24 + TAB_BAR_HEIGHT },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, paddingVertical: 18, textAlign: 'center' },
  empty: { fontSize: font.small, paddingVertical: 40, textAlign: 'center' },
});
