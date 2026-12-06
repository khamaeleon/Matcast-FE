import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { ProgramIcon } from '../src/components/ProgramIcon';
import { programInfo } from '../src/lib/programs';
import { useIntroStore } from '../src/store/intro';
import { useLocationStore } from '../src/store/location';
import { usePlacesStore } from '../src/store/places';
import { font, radius, tight, useTheme } from '../src/theme';

// 소개 화면에 띄우는 프로그램 핀(장식). 색은 가게 뱃지의 프로그램 색을 쓴다
const DECO = [
  { id: 'ttoganjip', x: '18%', y: 0, size: 56 },
  { id: 'tasty_guys', x: '62%', y: 18, size: 46 },
  { id: 'baekban', x: '40%', y: 96, size: 42 },
  { id: 'wednesday_food', x: '76%', y: 110, size: 40 },
] as const;

/** 첫 실행 소개 화면(한 번만). 시작하기 → 위치 권한 → 지도 */
export default function IntroScreen() {
  const t = useTheme();
  const places = usePlacesStore((s) => s.places);
  const count = places.length;
  const info = useMemo(() => programInfo(places), [places]);
  const start = async () => {
    await useIntroStore.getState().finish();
    useLocationStore.getState().locate();
    router.replace('/');
  };
  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      {/* 골목 지도 선화(ChatGPT 생성, 검은 선 + 투명) — 테마 색으로 옅게 칠한다 */}
      <Image
        source={require('../assets/intro-map.png')}
        resizeMode="cover"
        tintColor={t.sub}
        style={[StyleSheet.absoluteFill, styles.bgMap]}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
      <View style={styles.brandRow}>
        <Image source={require('../assets/mark.png')} tintColor={t.text} style={styles.brandMark} accessibilityElementsHidden importantForAccessibility="no" />
        <Text style={[styles.mark, { color: t.text }]}>맛캐스트</Text>
      </View>
      <View style={{ gap: 18 }}>
        <Text accessibilityRole="header" style={[styles.hero, { color: t.text }]}>
          방송 나온 집,{'\n'}지금 내 근처{'\n'}
          <Text style={{ backgroundColor: t.brand, color: t.onBrand }}> 바로 가자 </Text>
        </Text>
        <Text style={[styles.lead, { color: t.sub }]}>
          또간집부터 수요미식회까지{'\n'}방송 맛집{count ? ` ${count.toLocaleString()}곳` : ''}을 지도 하나에.
        </Text>
      </View>
      <View style={styles.deco} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {DECO.map((d) => (
          <View key={d.id} style={[styles.pin, { left: d.x, top: d.y, width: d.size, height: d.size, backgroundColor: info.get(d.id)?.color ?? t.sub, borderColor: t.card }]}>
            <View style={{ transform: [{ rotate: '45deg' }] }}>
              <ProgramIcon programId={d.id} size={d.size * 0.46} color={t.onAccent} strokeWidth={2.4} />
            </View>
          </View>
        ))}
      </View>
      <View style={{ gap: 14 }}>
        <Pressable onPress={start} accessibilityRole="button" style={[styles.cta, { backgroundColor: t.brand }]}>
          <Text style={[styles.ctaText, { color: t.onBrand }]}>시작하기</Text>
          <Ionicons name="arrow-forward" size={20} color={t.onBrand} />
        </Pressable>
        <Text style={[styles.note, { color: t.sub }]}>위치는 근처 가게를 찾을 때만 써요</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 26, paddingTop: 36, paddingBottom: 24, justifyContent: 'space-between' },
  bgMap: { width: '100%', height: '100%', opacity: 0.16 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  brandMark: { width: 30, height: 30 },
  mark: { fontSize: 26, fontWeight: '900', letterSpacing: -1.4 },
  hero: { fontSize: 50, lineHeight: 56, fontWeight: '900', letterSpacing: -2.6 },
  lead: { fontSize: 17, lineHeight: 26, fontWeight: '500', letterSpacing: tight.body },
  deco: { height: 170 },
  pin: { position: 'absolute', borderRadius: 999, borderBottomLeftRadius: 4, borderWidth: 3, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-45deg' }] },
  cta: { height: 58, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  ctaText: { fontSize: font.h2, fontWeight: '900', letterSpacing: tight.h2 },
  note: { textAlign: 'center', fontSize: font.small, fontWeight: '600' },
});
