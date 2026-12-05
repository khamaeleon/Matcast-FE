import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Chip } from '../../src/components/Chip';
import { KakaoMap, type KakaoMapHandle } from '../../src/components/KakaoMap';
import { LocateButton } from '../../src/components/LocateButton';
import { DragSheet } from '../../src/components/DragSheet';
import { PlaceDetail, PlaceHeader } from '../../src/components/PlaceDetail';
import { SearchBar } from '../../src/components/SearchBar';
import { filterPlaces, sortPlaces } from '../../src/lib/filter';
import { distanceMeters, formatDistance } from '../../src/lib/geo';
import { placesToMarkers, type MapMessage } from '../../src/lib/kakaoMap';
import { useLocationStore } from '../../src/store/location';
import { useMapFocusStore } from '../../src/store/mapFocus';
import { usePlacesStore } from '../../src/store/places';
import { useSavedStore } from '../../src/store/saved';
import { font, useTheme } from '../../src/theme';

const KAKAO_JS_KEY = (process.env.EXPO_PUBLIC_KAKAO_JS_KEY ?? '').trim();
/** 목록에서 고른 가게를 보여 줄 확대 수준 (카카오 지도 level, 작을수록 가까이) */
const FOCUS_LEVEL = 3;
/** 접힌 시트에서 손잡이 아래 남기는 여백 */
const SHEET_PEEK_GAP = 14;
const radiusLabel = (m: number) => (m >= 1000 ? `반경 ${m / 1000}km` : `반경 ${m}m`);

/**
 * 지도 탭: 검색·프로그램·반경 필터, 핀, 하단 시트.
 * 시트에는 고른 핀(없으면 가장 가까운 가게)이 보이고, 끌어올리면 가게 상세(PlaceDetail)가 펼쳐진다.
 */
export default function MapScreen() {
  const t = useTheme();
  const map = useRef<KakaoMapHandle>(null);
  const { places, programs, status, load } = usePlacesStore();
  const { me, locate } = useLocationStore();
  const radiusM = useSavedStore((s) => s.radiusM);
  const [ready, setReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(KAKAO_JS_KEY ? null : '카카오 JS 키가 설정되지 않았어요');
  const [query, setQuery] = useState('');
  const [programId, setProgramId] = useState<string | null>(null);
  const [useRadius, setUseRadius] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [screenH, setScreenH] = useState(0);
  const [headerH, setHeaderH] = useState(0);

  const visible = useMemo(
    () => filterPlaces(places, { query, programId, radiusM: useRadius ? radiusM : null, me }),
    [places, query, programId, useRadius, radiusM, me],
  );
  const nearest = useMemo(() => sortPlaces(visible, 'distance', me)[0] ?? null, [visible, me]);

  useEffect(() => {
    if (ready) map.current?.run('setPlaces', placesToMarkers(visible));
  }, [ready, visible]);
  useEffect(() => {
    if (!ready || !me) return;
    map.current?.run('setMe', me.lat, me.lng);
    map.current?.run('moveTo', me.lat, me.lng, 5);
  }, [ready, me]);
  // 목록에서 가게를 누르면: 필터에 가려지면 풀고, 그 가게를 선택하고, 가까이 확대한다.
  // (위의 내 위치 이동보다 뒤에 둬서, 둘이 같이 실행돼도 가게 쪽이 이긴다)
  const focusReq = useMapFocusStore((s) => s.request);
  const handledSeq = useRef(0);
  useEffect(() => {
    if (!focusReq || focusReq.seq === handledSeq.current) return;
    const p = places.find((x) => x.id === focusReq.id);
    if (!p) return;
    if (!visible.some((x) => x.id === p.id)) {
      setQuery('');
      setProgramId(null);
      setUseRadius(false);
    }
    setSelectedId(p.id);
    setExpanded(false);
    if (!ready) return; // 지도가 준비되면 다시 실행돼 확대한다
    handledSeq.current = focusReq.seq;
    map.current?.run('moveTo', p.lat, p.lng, FOCUS_LEVEL);
  }, [focusReq, places, visible, ready]);
  useEffect(() => {
    if (ready) map.current?.run('setSelected', selectedId);
  }, [ready, selectedId]);

  const onMapMessage = useCallback((m: MapMessage) => {
    if (m.type === 'ready') setReady(true);
    else if (m.type === 'select') setSelectedId(m.id);
    else if (m.type === 'mapClick') {
      setSelectedId(null);
      setExpanded(false);
    }
    else setMapError(m.message);
  }, []);

  const onLocate = useCallback(async () => {
    const c = me ?? (await locate());
    if (c && ready) map.current?.run('moveTo', c.lat, c.lng, 5);
  }, [me, locate, ready]);

  const selected = visible.find((p) => p.id === selectedId) ?? null;
  const sheetPlace = selected ?? nearest;
  const dist = (p: { lat: number; lng: number }) => (me ? formatDistance(distanceMeters(me, p)) : null);
  const banner = mapError ?? (status === 'error' ? '맛집 정보를 불러오지 못했어요' : null);
  // 접힌 시트는 손잡이(요약 + 가게 이름·업종·주소)까지만 보이게, 그 높이를 재서 쓴다
  const COLLAPSED = headerH > 0 ? headerH + SHEET_PEEK_GAP : 150;
  const expandedH = Math.max(screenH - 64, COLLAPSED);
  const summary = me
    ? `${useRadius ? radiusLabel(radiusM) : '주변'} 방송 맛집 ${visible.length}곳`
    : `방송 맛집 ${visible.length}곳`;

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]} onLayout={(e) => setScreenH(e.nativeEvent.layout.height)}>
      {KAKAO_JS_KEY ? <KakaoMap ref={map} jsKey={KAKAO_JS_KEY} onMessage={onMapMessage} /> : null}

      <View style={[styles.top, { top: 8 }]}>
        <SearchBar value={query} onChange={setQuery} elevated />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <Chip label="전체" on={programId === null} onPress={() => setProgramId(null)} />
          {programs.map((pr) => (
            <Chip
              key={pr.id}
              label={pr.name}
              dot={places.find((p) => p.programs[0]?.id === pr.id)?.programs[0]?.color}
              on={programId === pr.id}
              onPress={() => setProgramId(programId === pr.id ? null : pr.id)}
            />
          ))}
          {me ? <Chip label={radiusLabel(radiusM)} on={useRadius} onPress={() => setUseRadius(!useRadius)} /> : null}
        </ScrollView>
        {banner ? (
          <View style={[styles.banner, { backgroundColor: t.card }]}>
            <Text style={[styles.bannerText, { color: t.danger, flex: 1 }]}>{banner}</Text>
            {status === 'error' && !mapError ? (
              <Pressable onPress={load} hitSlop={8}>
                <Text style={[styles.bannerText, { color: t.accent }]}>다시 시도</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>

      <LocateButton onPress={onLocate} bottom={COLLAPSED + 16} />

      {screenH > 0 ? (
        <DragSheet
          collapsedHeight={COLLAPSED}
          onHeaderHeight={setHeaderH}
          expandedHeight={expandedH}
          expanded={expanded && sheetPlace !== null}
          onExpandedChange={(v) => setExpanded(v && sheetPlace !== null)}
          header={
            <View style={styles.sheetHeader}>
              <View style={styles.sheetHead}>
                <Text style={[styles.sheetTitle, { color: t.sub }]}>{selected ? '선택한 가게' : summary}</Text>
                <Pressable onPress={() => router.navigate('/list')} hitSlop={10} accessibilityRole="link">
                  <Text style={[styles.more, { color: t.sub }]}>목록으로</Text>
                </Pressable>
              </View>
              {sheetPlace ? <PlaceHeader place={sheetPlace} distance={dist(sheetPlace)} /> : (
                <Text style={[styles.empty, { color: t.sub }]}>{status === 'loading' ? '불러오는 중…' : '조건에 맞는 가게가 없어요'}</Text>
              )}
            </View>
          }
        >
          {sheetPlace ? <PlaceDetail place={sheetPlace} showHeader={false} /> : null}
        </DragSheet>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: { position: 'absolute', left: 16, right: 16, gap: 10 },
  chips: { gap: 8, paddingRight: 8 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, elevation: 6 },
  bannerText: { fontSize: 14, fontWeight: '600' },
  sheetHeader: { gap: 10, paddingBottom: 4 },
  sheetHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  sheetTitle: { fontSize: font.small, fontWeight: '700' },
  more: { fontSize: font.small, fontWeight: '600' },
  empty: { fontSize: font.small, paddingVertical: 20 },
});
