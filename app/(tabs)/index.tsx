import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Chip } from '../../src/components/Chip';
import { KakaoMap, type KakaoMapHandle } from '../../src/components/KakaoMap';
import { LocateButton } from '../../src/components/LocateButton';
import { DragSheet } from '../../src/components/DragSheet';
import { PlaceDetail, PlaceHeader } from '../../src/components/PlaceDetail';
import { SearchBar } from '../../src/components/SearchBar';
import { filterPlaces } from '../../src/lib/filter';
import { distanceMeters, formatDistance } from '../../src/lib/geo';
import { onPinTap } from '../../src/lib/sheet';
import { placesToMarkers, type MapMessage } from '../../src/lib/kakaoMap';
import { useLocationStore } from '../../src/store/location';
import { useMapFocusStore } from '../../src/store/mapFocus';
import { usePlacesStore } from '../../src/store/places';
import { font, useTheme } from '../../src/theme';

const KAKAO_JS_KEY = (process.env.EXPO_PUBLIC_KAKAO_JS_KEY ?? '').trim();
/** 목록에서 고른 가게를 보여 줄 확대 수준 (카카오 지도 level, 작을수록 가까이) */
const FOCUS_LEVEL = 3;
/** 접힌 시트에서 손잡이 아래 남기는 여백 */
const SHEET_PEEK_GAP = 14;

/**
 * 지도 탭: 검색·프로그램·반경 필터, 핀, 하단 시트.
 * 핀을 누르면 그 가게가 선택돼 하단 시트가 나오고(끌어올리면 가게 상세), 지도의 다른 곳을 누르면 선택이 풀리고 시트가 사라진다.
 */
export default function MapScreen() {
  const t = useTheme();
  const map = useRef<KakaoMapHandle>(null);
  const { places, programs, status, load } = usePlacesStore();
  const { me, locate } = useLocationStore();
  const [ready, setReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(KAKAO_JS_KEY ? null : '카카오 JS 키가 설정되지 않았어요');
  const [query, setQuery] = useState('');
  const [programId, setProgramId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [screenH, setScreenH] = useState(0);
  const [headerH, setHeaderH] = useState(0);

  const visible = useMemo(
    () => filterPlaces(places, { query, programId }),
    [places, query, programId],
  );
  // 프로그램 칩 색 = 가게 뱃지의 프로그램 색
  const programColors = useMemo(() => {
    const m = new Map<string, string>();
    for (const p of places) for (const b of p.programs) if (!m.has(b.id)) m.set(b.id, b.color);
    return m;
  }, [places]);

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

  // 핀을 처음 누르면 선택(시트 접힌 채), 고른 핀을 한 번 더 누르면 시트가 올라와 가게 상세
  const selectedRef = useRef<number | null>(null);
  selectedRef.current = selectedId;
  const onMapMessage = useCallback((m: MapMessage) => {
    if (m.type === 'ready') setReady(true);
    else if (m.type === 'select') {
      const next = onPinTap(selectedRef.current, m.id);
      setSelectedId(next.selectedId);
      setExpanded(next.expand);
    }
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
  const dist = (p: { lat: number; lng: number }) => (me ? formatDistance(distanceMeters(me, p)) : null);
  const banner = mapError ?? (status === 'error' ? '맛집 정보를 불러오지 못했어요' : null);
  // 가게를 고르면 하단 시트가 나온다. 접힌 시트는 가게 이름·업종·주소까지만 보이게, 그 높이를 재서 쓴다
  const COLLAPSED = headerH > 0 ? headerH + SHEET_PEEK_GAP : 120;
  const expandedH = Math.max(screenH - 64, COLLAPSED);
  // 시트가 없을 때 검색·필터 결과가 비면 위쪽에 알려 준다
  const emptyNotice = status === 'ready' && visible.length === 0 ? '조건에 맞는 가게가 없어요' : null;

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]} onLayout={(e) => setScreenH(e.nativeEvent.layout.height)}>
      {KAKAO_JS_KEY ? <KakaoMap ref={map} jsKey={KAKAO_JS_KEY} onMessage={onMapMessage} /> : null}

      <View style={[styles.top, { top: 8 }]}>
        <SearchBar value={query} onChange={setQuery} elevated />
        {/* 칩 줄은 화면 끝까지 스크롤되게(좌우 여백 밖으로 뺌), 여백은 첫 칩 앞과 마지막 칩 뒤에만 */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow} contentContainerStyle={styles.chips}>
          <Chip label="전체" on={programId === null} onPress={() => setProgramId(null)} />
          {programs.map((pr) => (
            <Chip
              key={pr.id}
              label={pr.name}
              color={programColors.get(pr.id)}
              programId={pr.id}
              on={programId === pr.id}
              onPress={() => setProgramId(programId === pr.id ? null : pr.id)}
            />
          ))}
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
        ) : emptyNotice ? (
          <View style={[styles.banner, { backgroundColor: t.card }]}>
            <Text style={[styles.bannerText, { color: t.sub, flex: 1 }]}>{emptyNotice}</Text>
          </View>
        ) : null}
      </View>

      <LocateButton onPress={onLocate} bottom={selected ? COLLAPSED + 16 : 16} />

      {screenH > 0 && selected ? (
        <DragSheet
          collapsedHeight={COLLAPSED}
          onHeaderHeight={setHeaderH}
          expandedHeight={expandedH}
          expanded={expanded}
          onExpandedChange={setExpanded}
          header={
            <View style={styles.sheetHeader}>
              <PlaceHeader place={selected} distance={dist(selected)} compact />
            </View>
          }
        >
          <PlaceDetail place={selected} showHeader={false} />
        </DragSheet>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: { position: 'absolute', left: 16, right: 16, gap: 10 },
  chipRow: { marginHorizontal: -16 },
  chips: { gap: 8, paddingHorizontal: 16 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, elevation: 6 },
  bannerText: { fontSize: 14, fontWeight: '600' },
  sheetHeader: { gap: 6, paddingBottom: 2 },
});
