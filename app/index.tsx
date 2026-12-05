import * as Location from 'expo-location';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { KakaoMap, type KakaoMapHandle } from '../src/components/KakaoMap';
import { LocateButton } from '../src/components/LocateButton';
import { PlaceCard } from '../src/components/PlaceCard';
import { distanceMeters, formatDistance, type LatLng } from '../src/lib/geo';
import { placesToMarkers, type MapMessage } from '../src/lib/kakaoMap';
import { usePlacesStore } from '../src/store/places';
import { useTheme } from '../src/theme';

const KAKAO_JS_KEY = (process.env.EXPO_PUBLIC_KAKAO_JS_KEY ?? '').trim();

/** 지도 한 화면: 내 위치 중심, 방송 맛집 핀, 핀을 누르면 하단 카드. 위치를 모르면 지도 기본값(서울시청). */
export default function MapScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const map = useRef<KakaoMapHandle>(null);
  const { places, status, load } = usePlacesStore();
  const [ready, setReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(KAKAO_JS_KEY ? null : '카카오 JS 키가 설정되지 않았어요');
  const [me, setMe] = useState<LatLng | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const locate = useCallback(async () => {
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) return;
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setMe({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    } catch {
      // 위치를 못 받으면 서울시청 그대로
    }
  }, []);

  useEffect(() => {
    load();
    locate();
  }, [load, locate]);

  // 지도가 준비된 뒤에 핀·내 위치·선택을 지도에 반영
  useEffect(() => {
    if (ready) map.current?.run('setPlaces', placesToMarkers(places));
  }, [ready, places]);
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

  const onLocate = useCallback(() => {
    if (me && ready) map.current?.run('moveTo', me.lat, me.lng, 5);
    else locate();
  }, [me, ready, locate]);

  const selected = useMemo(() => places.find((p) => p.id === selectedId) ?? null, [places, selectedId]);
  const distance = selected && me ? formatDistance(distanceMeters(me, selected)) : null;
  const banner = mapError ?? (status === 'error' ? '맛집 정보를 불러오지 못했어요' : null);

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      {KAKAO_JS_KEY ? <KakaoMap ref={map} jsKey={KAKAO_JS_KEY} onMessage={onMapMessage} /> : null}

      {banner ? (
        <View style={[styles.banner, { top: insets.top + 12, backgroundColor: t.card }]}>
          <Text style={[styles.bannerText, { color: t.danger, flex: 1 }]}>{banner}</Text>
          {status === 'error' && !mapError ? (
            <Pressable onPress={load} hitSlop={8}>
              <Text style={[styles.bannerText, { color: t.accent }]}>다시 시도</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <LocateButton onPress={onLocate} bottom={insets.bottom + 24 + (selected ? 300 : 0)} />

      {selected ? (
        <PlaceCard place={selected} distance={distance} onClose={() => setSelectedId(null)} bottomInset={insets.bottom} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  banner: {
    position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 12,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, elevation: 6,
  },
  bannerText: { fontSize: 14, fontWeight: '600' },
});
