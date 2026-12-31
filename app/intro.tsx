import { router } from 'expo-router';
import { useContext, useEffect, useState } from 'react';
import { Animated, Image, Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { SplashShowing } from '../src/components/AnimatedSplash';
import { FoodArt } from '../src/components/FoodImage';
import { Icon } from '../src/components/Icon';
import { KakaoMap } from '../src/components/KakaoMap';
import { LoginButton } from '../src/components/LoginButton';
import { ProgramIcon } from '../src/components/ProgramIcon';
import { Steam } from '../src/components/Steam';
import { useRise } from '../src/lib/motion';
import { playSimmer } from '../src/lib/sounds';
import { useIntroStore } from '../src/store/intro';
import { useLocationStore } from '../src/store/location';
import { usePlacesStore } from '../src/store/places';
import { useSessionStore } from '../src/store/session';
import { cardShadow, display, font, radius, tight, useTheme } from '../src/theme';

const KAKAO_JS_KEY = (process.env.EXPO_PUBLIC_KAKAO_JS_KEY ?? '').trim();

/** 그릇 둘레에 놓는 프로그램 아이콘(장식) — 차례로 떠오른다 */
const DECO: { id: string; size: number; at: ViewStyle }[] = [
  { id: 'ttoganjip', size: 60, at: { left: '2%', top: '12%' } },
  { id: 'tasty_guys', size: 54, at: { right: '3%', top: '6%' } },
  { id: 'baekban', size: 48, at: { left: '7%', bottom: '10%' } },
  { id: 'three_kings', size: 50, at: { right: '6%', bottom: '14%' } },
];

/** 첫 실행 소개 화면(한 번만). 로그인하기(팝업에서 고른다) / 로그인 없이 시작하기 → 위치 권한 → 지도. 로그인했거나 서버에 로그인이 없으면 시작하기 하나 */
export default function IntroScreen() {
  const t = useTheme();
  const count = usePlacesStore((s) => s.places.length);
  const bowl = useRise(true);
  const splash = useContext(SplashShowing);
  // 스플래시가 걷히면 보글보글, 이 화면을 떠나면 멈춘다
  useEffect(() => (splash ? undefined : playSimmer()), [splash]);
  // 읽는 동안 지도 엔진을 미리 켜 둔다 — '시작하기'를 누른 뒤 빈 지도를 기다리지 않게. 켤 때 잠깐 멈추므로 움직임이 끝난 뒤에
  const [warm, setWarm] = useState(false);
  useEffect(() => {
    if (splash || Platform.OS === 'web') return;
    const timer = setTimeout(() => setWarm(true), 700);
    return () => clearTimeout(timer);
  }, [splash]);
  const canPick = useSessionStore((s) => s.logins.length > 0 && !s.token);
  const start = async () => {
    await useIntroStore.getState().finish();
    useLocationStore.getState().locate();
    router.replace('/');
  };
  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      {warm && KAKAO_JS_KEY ? <View pointerEvents="none" style={styles.warm}><KakaoMap jsKey={KAKAO_JS_KEY} onMessage={() => {}} /></View> : null}
      {/* 골목 지도 선화(ChatGPT 생성, 검은 선 + 투명) — 테마 색으로 옅게 칠한다 */}
      <View style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Image source={require('../assets/intro-map.png')} resizeMode="cover" tintColor={t.sub} style={styles.bgMap} />
      </View>
      <View style={styles.brandRow}>
        <Image source={require('../assets/icon.png')} style={styles.brandMark} accessibilityElementsHidden importantForAccessibility="no" />
        <Text style={[styles.mark, { color: t.text }]}>맛캐스트</Text>
      </View>
      <View style={{ gap: 12 }}>
        <Text accessibilityRole="header" style={[styles.hero, { color: t.text }]}>방송 나온 집,{'\n'}지금 내 근처{'\n'}바로 가자</Text>
        <Text style={[styles.lead, { color: t.sub }]}>
          또간집부터 수요미식회까지{'\n'}방송 맛집{count ? ` ${count.toLocaleString()}곳` : ''}을 지도 하나에
        </Text>
      </View>
      <View style={styles.table} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Animated.View style={[styles.bowl, bowl]}>
          <FoodArt kind="soup_rice" />
          <Steam active color={t.iconMutedAccent} />
        </Animated.View>
        {DECO.map((d, i) => <Deco key={d.id} {...d} order={i + 1} />)}
      </View>
      <View style={{ gap: 12 }}>
        {canPick ? (
          <>
            <LoginButton onDone={start} />
            <Pressable onPress={start} accessibilityRole="button" style={[styles.guest, cardShadow(t, 3), { backgroundColor: t.card }]}>
              <Text style={[styles.guestText, { color: t.text }]}>로그인 없이 시작하기</Text>
            </Pressable>
          </>
        ) : (
          <Pressable onPress={start} accessibilityRole="button" style={[styles.cta, cardShadow(t), { backgroundColor: t.brand }]}>
            <Text style={[styles.ctaText, { color: t.onBrand }]}>시작하기</Text>
            <Icon name="arrow" size={20} color={t.onBrand} />
          </Pressable>
        )}
        <Text style={[styles.note, { color: t.sub }]}>위치는 근처 가게를 찾을 때만 써요</Text>
      </View>
    </View>
  );
}

function Deco({ id, size, at, order }: (typeof DECO)[number] & { order: number }) {
  const t = useTheme();
  const rise = useRise(true, order * 90);
  return (
    <Animated.View style={[styles.deco, cardShadow(t), at, { width: size, height: size, borderRadius: size / 2, backgroundColor: t.onCover }, rise]}>
      <ProgramIcon programId={id} size={size * 0.6} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 26, paddingTop: 28, paddingBottom: 24, gap: 20 },
  warm: { position: 'absolute', width: 1, height: 1, opacity: 0, overflow: 'hidden' },
  bgMap: { width: '100%', height: '100%', opacity: 0.1 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandMark: { width: 32, height: 32, borderRadius: 8 },
  mark: { ...display, fontSize: 25 },
  hero: { ...display, fontSize: 47, lineHeight: 55, letterSpacing: -1 },
  lead: { fontSize: 16, lineHeight: 24, fontWeight: '500', letterSpacing: tight.body },
  // 남는 높이만큼 — 작은 화면에서는 그릇이 줄어든다
  table: { flex: 1, minHeight: 110, alignItems: 'center', justifyContent: 'center' },
  bowl: { height: '100%', maxHeight: 280, aspectRatio: 1 },
  deco: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  cta: { height: 58, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  ctaText: { fontSize: font.h2, fontWeight: '900', letterSpacing: tight.h2 },
  guest: { minHeight: 52, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  guestText: { fontSize: 16, fontWeight: '700', letterSpacing: tight.body },
  note: { textAlign: 'center', fontSize: font.small, fontWeight: '600' },
});
