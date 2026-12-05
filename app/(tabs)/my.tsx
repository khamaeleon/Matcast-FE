import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { PlaceRow } from '../../src/components/PlaceRow';
import { ScreenTitle } from '../../src/components/ScreenTitle';
import { distanceMeters, formatDistance } from '../../src/lib/geo';
import { useLocationStore } from '../../src/store/location';
import { usePlacesStore } from '../../src/store/places';
import { useSavedStore } from '../../src/store/saved';
import { ACCENTS, useThemeStore, type AccentKey } from '../../src/store/theme';
import { font, radius, useTheme } from '../../src/theme';

const PERMISSION_TEXT = { unknown: '확인 중', granted: '허용됨', denied: '허용 안 됨 · 눌러서 다시 요청', blocked: '꺼짐 · 눌러서 설정 열기' } as const;

/** MY 탭: 가고 싶은 곳 / 가봤어요(기기에만 저장), 설정 */
export default function MyScreen() {
  const t = useTheme();
  const places = usePlacesStore((s) => s.places);
  const { me, permission, locate } = useLocationStore();
  const { saved, visited } = useSavedStore();
  const { accent, setAccent } = useThemeStore();
  const [tab, setTab] = useState<'saved' | 'visited'>('saved');
  const list = useMemo(() => {
    const ids = tab === 'saved' ? saved : visited;
    return places.filter((p) => ids.includes(p.id));
  }, [tab, saved, visited, places]);

  const onPermission = () => (permission === 'blocked' ? Linking.openSettings() : locate());

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={[styles.content, { paddingTop: 12 }]}>
      <ScreenTitle>MY</ScreenTitle>

      <View style={styles.tiles}>
        <Pressable onPress={() => setTab('saved')} accessibilityRole="button" accessibilityState={{ selected: tab === 'saved' }}
          style={[styles.tile, { backgroundColor: t.accentSoft, borderColor: tab === 'saved' ? t.accent : 'transparent' }]}>
          <Ionicons name="bookmark-outline" size={22} color={t.accent} />
          <Text style={[styles.tileTitle, { color: t.text }]}>가고 싶은 곳</Text>
          <Text style={[styles.tileSub, { color: t.sub }]}>{saved.length}곳</Text>
        </Pressable>
        <Pressable onPress={() => setTab('visited')} accessibilityRole="button" accessibilityState={{ selected: tab === 'visited' }}
          style={[styles.tile, { backgroundColor: t.infoSoft, borderColor: tab === 'visited' ? t.info : 'transparent' }]}>
          <Ionicons name="checkmark-circle-outline" size={22} color={t.info} />
          <Text style={[styles.tileTitle, { color: t.text }]}>가봤어요</Text>
          <Text style={[styles.tileSub, { color: t.sub }]}>{visited.length}곳</Text>
        </Pressable>
      </View>

      <View>
        {list.length ? list.map((p) => <PlaceRow key={p.id} place={p} distance={me ? formatDistance(distanceMeters(me, p)) : null} />) : (
          <Text style={[styles.empty, { color: t.sub }]}>
            {tab === 'saved' ? '가게 상세에서 저장하면 여기 모여요' : '가게 상세에서 "가봤어요"를 누르면 기록돼요'}
          </Text>
        )}
      </View>

      <Text style={[styles.section, { color: t.sub }]}>설정</Text>
      <View style={[styles.row, { borderColor: t.line }]}>
        <Text style={[styles.rowLabel, { color: t.text }]}>테마 색상</Text>
        <View style={styles.swatches}>
          {(Object.keys(ACCENTS) as AccentKey[]).map((k) => (
            <Pressable key={k} onPress={() => setAccent(k)} hitSlop={4} accessibilityRole="radio"
              accessibilityLabel={`테마 색상 ${ACCENTS[k].label}`} accessibilityState={{ selected: accent === k }}
              style={[styles.swatchRing, { borderColor: accent === k ? ACCENTS[k].accent : 'transparent' }]}>
              <View style={[styles.swatch, { backgroundColor: ACCENTS[k].accent }]}>
                {accent === k ? <Ionicons name="checkmark" size={16} color={t.onAccent} /> : null}
              </View>
            </Pressable>
          ))}
        </View>
      </View>
      <Pressable onPress={onPermission} style={[styles.row, { borderColor: t.line }]} accessibilityRole="button">
        <Text style={[styles.rowLabel, { color: t.text }]}>위치 권한</Text>
        <Text style={[styles.rowValue, { color: t.sub }]}>{PERMISSION_TEXT[permission]}</Text>
      </Pressable>
      <View style={[styles.row, { borderColor: t.line }]}>
        <Text style={[styles.rowLabel, { color: t.text }]}>가게 댓글</Text>
        <Text style={[styles.rowValue, { color: t.sub }]}>준비 중</Text>
      </View>

      <Text style={[styles.section, { color: t.sub }]}>앱 정보</Text>
      <View style={[styles.row, { borderColor: t.line }]}>
        <Text style={[styles.rowLabel, { color: t.text }]}>버전</Text>
        <Text style={[styles.rowValue, { color: t.sub }]}>{Constants.expoConfig?.version ?? '-'}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 32, gap: 14 },
  tiles: { flexDirection: 'row', gap: 10 },
  tile: { flex: 1, borderRadius: radius.card, padding: 16, gap: 6, borderWidth: 2 },
  tileTitle: { fontSize: font.body, fontWeight: '700' },
  tileSub: { fontSize: 12 },
  empty: { fontSize: font.small, paddingVertical: 18 },
  section: { fontSize: font.small, fontWeight: '700', marginTop: 10 },
  row: { minHeight: 56, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 8, flexWrap: 'wrap' },
  rowLabel: { fontSize: font.body, fontWeight: '500' },
  rowValue: { fontSize: font.small },
  swatches: { flexDirection: 'row', gap: 6 },
  swatchRing: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  swatch: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
});
