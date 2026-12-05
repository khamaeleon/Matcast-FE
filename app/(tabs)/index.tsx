import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '../../src/components/Chip';
import { KakaoMap, type KakaoMapHandle } from '../../src/components/KakaoMap';
import { LocateButton } from '../../src/components/LocateButton';
import { PlaceCard } from '../../src/components/PlaceCard';
import { PlaceRow } from '../../src/components/PlaceRow';
import { SearchBar } from '../../src/components/SearchBar';
import { filterPlaces, sortPlaces } from '../../src/lib/filter';
import { distanceMeters, formatDistance } from '../../src/lib/geo';
import { placesToMarkers, type MapMessage } from '../../src/lib/kakaoMap';
import { useLocationStore } from '../../src/store/location';
import { usePlacesStore } from '../../src/store/places';
import { useSavedStore } from '../../src/store/saved';
import { font, radius, useTheme } from '../../src/theme';

const KAKAO_JS_KEY = (process.env.EXPO_PUBLIC_KAKAO_JS_KEY ?? '').trim();
const radiusLabel = (m: number) => (m >= 1000 ? `반경 ${m / 1000}km` : `반경 ${m}m`);

/** 지도 탭: 검색·프로그램·반경 필터, 핀, 하단 시트(주변 요약 또는 고른 가게) */
export default function MapScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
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
  useEffect(() => {
    if (ready) map.current?.run('setSelected', selectedId);
  }, [ready, selectedId]);

  const onMapMessage = useCallback((m: MapMessage) => {
    if (m.type === 'ready') setReady(true);
    else if (m.type === 'select') setSelectedId(m.id);
    else if (m.type === 'mapClick') setSelectedId(null);
    else setMapError(m.message);
  }, []);

  const onLocate = useCallback(async () => {
    const c = me ?? (await locate());
    if (c && ready) map.current?.run('moveTo', c.lat, c.lng, 5);
  }, [me, locate, ready]);

  const selected = visible.find((p) => p.id === selectedId) ?? null;
  const dist = (p: { lat: number; lng: number }) => (me ? formatDistance(distanceMeters(me, p)) : null);
  const banner = mapError ?? (status === 'error' ? '맛집 정보를 불러오지 못했어요' : null);
  const sheetHeight = selected ? 300 : 150;

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      {KAKAO_JS_KEY ? <KakaoMap ref={map} jsKey={KAKAO_JS_KEY} onMessage={onMapMessage} /> : null}

      <View style={[styles.top, { top: insets.top + 8 }]}>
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

      <LocateButton onPress={onLocate} bottom={sheetHeight + 16} />

      {selected ? (
        <PlaceCard place={selected} distance={dist(selected)} onClose={() => setSelectedId(null)} bottomInset={0} />
      ) : (
        <View style={[styles.sheet, { backgroundColor: t.card }]}>
          <View style={styles.sheetHead}>
            <Text style={[styles.sheetTitle, { color: t.text }]}>
              {me ? `${useRadius ? radiusLabel(radiusM) : '주변'} 방송 맛집 ${visible.length}곳` : `방송 맛집 ${visible.length}곳`}
            </Text>
            <Pressable onPress={() => router.navigate('/list')} hitSlop={10} accessibilityRole="link">
              <Text style={[styles.more, { color: t.sub }]}>목록으로</Text>
            </Pressable>
          </View>
          {nearest ? <PlaceRow place={nearest} distance={dist(nearest)} /> : (
            <Text style={[styles.empty, { color: t.sub }]}>{status === 'loading' ? '불러오는 중…' : '조건에 맞는 가게가 없어요'}</Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: { position: 'absolute', left: 16, right: 16, gap: 10 },
  chips: { gap: 8, paddingRight: 8 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, elevation: 6 },
  bannerText: { fontSize: 14, fontWeight: '600' },
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: radius.card + 6, borderTopRightRadius: radius.card + 6,
    paddingHorizontal: 18, paddingTop: 14, paddingBottom: 6, elevation: 12,
    shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: -2 },
  },
  sheetHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  sheetTitle: { fontSize: font.h2, fontWeight: '700' },
  more: { fontSize: font.small, fontWeight: '600' },
  empty: { fontSize: font.small, paddingVertical: 20 },
});
