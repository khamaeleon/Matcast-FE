import * as SplashScreen from 'expo-splash-screen';
import { createContext, useEffect, useRef, type ComponentProps } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { LOGO_BG, LOGO_INK, LOGO_PARTS, logoSvg, SPLASH_LOGO } from '../art/logo';
import { prepareSplashSound } from '../lib/sounds';
import { display } from '../theme';

// 이 화면이 그려질 때까지 시스템 스플래시(꺼진 텔레비전)를 붙잡아 둔다
SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 120 });

/** 스플래시가 아직 덮고 있는지 — 아래 화면이 소리를 겹쳐 내지 않게 */
export const SplashShowing = createContext(false);

const TOTAL = 2600;
/** '동작 줄이기' 에서 멈춘 로고를 보여 주는 시간 */
const STILL = 1000;
/** 재생을 부른 뒤 실제로 들리기까지(ms) — 그만큼 움직임을 늦게 시작한다. 이 값으로 에뮬레이터에서는 소리가 약 70 늦다 */
const SOUND_LAG = 60;
/** 다 켜진 모습(사라지기 직전) */
const DONE = 2200;

/**
 * 앱을 새로 켤 때마다: 젓가락이 꽂히고 → 화면이 켜지고 → 입맛을 다신 뒤 앱 화면으로.
 * 소리(assets/sounds/splash.m4a)는 아래 시각에 맞춰 섞은 한 파일이라, 움직임의 시각을 바꾸면 소리도 다시 만든다.
 * 시계 하나(ms)로 모든 조각을 움직여 네이티브 드라이버에 한 번에 넘긴다 — 켜는 동안 JS 가 바빠도 끊기지 않는다.
 */
export function AnimatedSplash({ onDone }: { onDone: () => void }) {
  const ms = useRef(new Animated.Value(0)).current;
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    (async () => {
      const still = await AccessibilityInfo.isReduceMotionEnabled().catch(() => false);
      if (!alive) return;
      if (still) ms.setValue(DONE);
      const play = still ? null : await prepareSplashSound();
      if (!alive) return;
      await SplashScreen.hideAsync().catch(() => {});
      if (!alive) return;
      if (still) timer = setTimeout(() => done.current(), STILL);
      else {
        play?.();
        Animated.timing(ms, { toValue: TOTAL, duration: TOTAL, delay: play ? SOUND_LAG : 0, easing: Easing.linear, useNativeDriver: true }).start(({ finished }) => finished && done.current());
      }
    })();
    return () => {
      alive = false;
      clearTimeout(timer);
      ms.stopAnimation();
    };
  }, [ms]);

  /** [시각, 값] 을 이은 움직임 */
  const at = (...keys: [number, number][]) => ms.interpolate({ inputRange: keys.map((k) => k[0]), outputRange: keys.map((k) => k[1]), extrapolate: 'clamp' });
  const stick = (start: number, side: 1 | -1) => ({
    opacity: at([start, 0], [start + 80, 1]),
    transform: [{ translateX: at([start, 108 * side], [start + 240, 0]) }, { translateY: at([start, -156], [start + 240, 0]) }],
  });
  const tv = {
    transformOrigin: '50% 91%',
    transform: [
      { scaleX: at([380, 1], [440, 1.05], [560, 1], [600, 1.05], [760, 1]) },
      { scaleY: at([380, 1], [440, 0.93], [560, 1], [600, 0.93], [690, 1.03], [760, 1]) },
    ],
  };
  const screen = {
    transformOrigin: '50% 59.5%',
    transform: [{ scaleX: at([760, 0], [880, 1]) }, { scaleY: at([880, 0.05], [990, 1.06], [1060, 1]) }],
  };
  const eyes = { transformOrigin: '50% 55%', transform: [{ scaleY: at([1330, 1], [1420, 0.12], [1510, 1]) }] };
  const tongue = {
    transformOrigin: '50% 64%',
    transform: [{ translateX: at([1560, 0], [1720, -6], [1940, 6], [2080, 0]) }, { scaleY: at([1560, 1], [1720, 1.35], [1940, 1.35], [2080, 1]) }],
  };

  return (
    <Animated.View
      accessible
      accessibilityRole="image"
      accessibilityLabel="맛캐스트"
      style={[StyleSheet.absoluteFill, styles.root, { opacity: at([DONE, 1], [TOTAL, 0]), transform: [{ scale: at([DONE, 1], [TOTAL, 1.08]) }] }]}
    >
      {/* 이름이 나올 때 로고가 살짝 올라가 둘이 함께 가운데에 온다 */}
      <Animated.View style={{ transform: [{ translateY: at([860, 0], [1200, -34]) }] }}>
        <View style={styles.logo}>
          <Part name="stickLeft" style={stick(150, -1)} />
          <Part name="stickRight" style={stick(320, 1)} />
          <Animated.View style={[StyleSheet.absoluteFill, tv]}>
            <Part name="body" />
            <Animated.View style={[StyleSheet.absoluteFill, screen]}>
              <Part name="screen" />
              <Part name="eyes" style={eyes} />
              <Part name="tongue" style={tongue} />
            </Animated.View>
          </Animated.View>
        </View>
        <View style={styles.words}>
          <Animated.View style={{ opacity: at([900, 0], [1060, 1]), transform: [{ translateY: at([900, 18], [1120, -3], [1230, 0]) }] }}>
            <Text maxFontSizeMultiplier={1.2} style={styles.name}>맛캐스트</Text>
          </Animated.View>
          <Animated.View style={{ opacity: at([1100, 0], [1350, 1]) }}>
            <Text maxFontSizeMultiplier={1.2} style={styles.tag}>방송에 나온 그 집</Text>
          </Animated.View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const Part = ({ name, style }: { name: keyof typeof LOGO_PARTS; style?: ComponentProps<typeof Animated.View>['style'] }) => (
  <Animated.View style={[StyleSheet.absoluteFill, style]}><SvgXml xml={logoSvg(LOGO_PARTS[name])} width="100%" height="100%" /></Animated.View>
);

const styles = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', backgroundColor: LOGO_BG },
  logo: { width: SPLASH_LOGO, height: SPLASH_LOGO },
  // 로고 칸 아래에 걸어 둔다 — 자리를 차지하면 로고가 시스템 스플래시와 어긋난다
  words: { position: 'absolute', top: SPLASH_LOGO + 6, left: -60, right: -60, alignItems: 'center', gap: 2 },
  name: { ...display, fontSize: 42, color: LOGO_INK },
  tag: { ...display, fontSize: 17, color: LOGO_INK },
});
