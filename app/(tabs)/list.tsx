import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { Chip } from '../../src/components/Chip';
import { PlaceRow } from '../../src/components/PlaceRow';
import { showOnMap } from '../../src/lib/nav';
import { ScreenTitle } from '../../src/components/ScreenTitle';
import { SearchBar } from '../../src/components/SearchBar';
import { filterPlaces, sortPlaces, type PlaceSort } from '../../src/lib/filter';
import { distanceMeters, formatDistance, radiusLabel } from '../../src/lib/geo';
import { useLocationStore } from '../../src/store/location';
import { useSavedStore } from '../../src/store/saved';
import { usePlacesStore } from '../../src/store/places';
import { font, useTheme } from '../../src/theme';

/** 목록 탭: 검색, 가까운 순 / 최신 회차 순 */
export default function ListScreen() {
  const t = useTheme();
  const { places, status, load } = usePlacesStore();
  const me = useLocationStore((s) => s.me);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<PlaceSort>('distance');

  const { radiusM, radiusOn, setRadiusOn } = useSavedStore();
  const rows = useMemo(
    () => sortPlaces(filterPlaces(places, { query, radiusM: radiusOn ? radiusM : null, me }), sort, me),
    [places, query, radiusOn, radiusM, sort, me],
  );

  return (
    <View style={[styles.root, { backgroundColor: t.bg, paddingTop: 12 }]}>
      <View style={styles.head}>
        <ScreenTitle>목록</ScreenTitle>
        <SearchBar value={query} onChange={setQuery} />
        <View style={styles.chips}>
          <Chip label="가까운 순" on={sort === 'distance'} onPress={() => setSort('distance')} />
          <Chip label="최신 회차 순" on={sort === 'recent'} onPress={() => setSort('recent')} />
          {me ? <Chip label={radiusLabel(radiusM)} on={radiusOn} onPress={() => setRadiusOn(!radiusOn)} /> : null}
        </View>
        <Text style={[styles.meta, { color: t.sub }]}>
          {me ? (radiusOn ? `내 위치에서 ${radiusLabel(radiusM).replace('반경 ', '')} 안` : '내 위치 기준 · 전체 거리') : '위치를 모르면 반경 검색과 거리 순 정렬이 되지 않아요'} · {rows.length}곳
        </Text>
      </View>
      <FlatList
        data={rows}
        keyExtractor={(p) => String(p.id)}
        contentContainerStyle={styles.list}
        refreshing={status === 'loading'}
        onRefresh={load}
        renderItem={({ item }) => <PlaceRow place={item} distance={me ? formatDistance(distanceMeters(me, item)) : null} onPress={() => showOnMap(item.id)} />}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: t.sub }]}>
            {status === 'error' ? '맛집 정보를 불러오지 못했어요. 당겨서 다시 시도해 주세요.' : '조건에 맞는 가게가 없어요'}
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  head: { paddingHorizontal: 20, gap: 12, paddingBottom: 4 },
  chips: { flexDirection: 'row', gap: 8 },
  meta: { fontSize: font.small },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  empty: { fontSize: font.small, paddingVertical: 40, textAlign: 'center' },
});
