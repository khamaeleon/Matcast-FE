import * as Location from 'expo-location';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, type Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Place } from '../src/api/places';
import { LocateButton } from '../src/components/LocateButton';
import { PlaceCard } from '../src/components/PlaceCard';
import { DEFAULT_CENTER, distanceMeters, formatDistance, type LatLng } from '../src/lib/geo';
import { usePlacesStore } from '../src/store/places';
import { useTheme } from '../src/theme';

const region = (c: LatLng, delta: number): Region => ({
  latitude: c.lat, longitude: c.lng, latitudeDelta: delta, longitudeDelta: delta,
});

/** 지도 한 화면: 내 위치 중심, 방송 맛집 핀, 핀을 누르면 하단 카드 */
export default function MapScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const map = useRef<MapView>(null);
  const { places, status, load } = usePlacesStore();
  const [me, setMe] = useState<LatLng | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const locate = useCallback(async () => {
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) return;
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setMe(c);
      map.current?.animateToRegion(region(c, 0.03), 500);
    } catch {
      // 위치를 못 받으면 서울시청 그대로
    }
  }, []);

  useEffect(() => {
    load();
    locate();
  }, [load, locate]);

  const selected = useMemo(() => places.find((p) => p.id === selectedId) ?? null, [places, selectedId]);
  const distance = selected && me ? formatDistance(distanceMeters(me, selected)) : null;
  const cardSpace = selected ? 300 : 0;

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <MapView
        ref={map}
        style={StyleSheet.absoluteFill}
        initialRegion={region(DEFAULT_CENTER, 0.05)}
        showsUserLocation={me !== null}
        showsMyLocationButton={false}
        toolbarEnabled={false}
        onPress={() => setSelectedId(null)}
      >
        {places.map((p: Place) => (
          <Marker
            key={p.id}
            coordinate={{ latitude: p.lat, longitude: p.lng }}
            pinColor={p.programs[0]?.color ?? t.accent}
            title={p.name}
            description={p.programs.length > 1 ? `${p.programs.length}개 프로그램` : p.programs[0]?.shortName}
            onPress={(e) => {
              e.stopPropagation();
              setSelectedId(p.id);
            }}
          />
        ))}
      </MapView>

      {status === 'error' ? (
        <View style={[styles.banner, { top: insets.top + 12, backgroundColor: t.card }]}>
          <Text style={[styles.bannerText, { color: t.danger }]}>맛집 정보를 불러오지 못했어요</Text>
          <Pressable onPress={load} hitSlop={8}>
            <Text style={[styles.bannerText, { color: t.accent }]}>다시 시도</Text>
          </Pressable>
        </View>
      ) : null}

      <LocateButton onPress={locate} bottom={insets.bottom + 24 + cardSpace} />

      {selected ? (
        <PlaceCard place={selected} distance={distance} onClose={() => setSelectedId(null)} bottomInset={insets.bottom} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  banner: {
    position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, elevation: 6,
  },
  bannerText: { fontSize: 14, fontWeight: '600' },
});
