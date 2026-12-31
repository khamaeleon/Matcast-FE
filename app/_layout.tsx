import { loadAsync } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedSplash, SplashShowing } from '../src/components/AnimatedSplash';
import { useAdsStore } from '../src/store/ads';
import { useLocationStore } from '../src/store/location';
import { usePlacesStore } from '../src/store/places';
import { useSessionStore } from '../src/store/session';
import { useSavedStore } from '../src/store/saved';
import { useSoundStore } from '../src/store/sound';
import { useIntroStore } from '../src/store/intro';
import { useThemeStore } from '../src/store/theme';
import { isPreview } from '../src/lib/preview';
import { useThemeMode } from '../src/theme';
import { useTheme } from '../src/theme';

// 앱은 글꼴이 심겨 있다(app.config.ts). 웹만 여기서 불러오고, 오기 전에는 기기 글꼴로 보인다(첫 화면을 막지 않는다)
if (Platform.OS === 'web') loadAsync({ Jua: require('../assets/fonts/Jua-Regular.ttf') }).catch(() => {});

/**
 * 상단 상태바·하단 시스템 버튼(내비게이션 바) 영역을 비워 둔다.
 * Android 는 edge-to-edge 라 화면이 그 아래까지 그려지므로, 모든 화면을 그 사이에만 둔다.
 * 그래서 각 화면은 insets 를 따로 더하지 않는다(하단 탭도 safeAreaInsets 0).
 */
function SystemBars({ children }: { children: ReactNode }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <View style={{ height: insets.top, backgroundColor: t.bg }} />
      <View style={{ flex: 1, paddingLeft: insets.left, paddingRight: insets.right }}>{children}</View>
      <View style={{ height: insets.bottom, backgroundColor: t.card }} />
    </View>
  );
}

/** 앱 시작 시 한 번: 가게 데이터, 광고 설정, 저장 기록, 테마. 내 위치는 소개 화면을 본 뒤에만 묻는다 */
export default function RootLayout() {
  const mode = useThemeMode();
  // 앱을 새로 켤 때마다 나온다(어드민 휴대폰 미리보기는 건너뜀). 그동안 뒤에서 가게를 불러온다
  const [splash, setSplash] = useState(!isPreview);
  useEffect(() => {
    usePlacesStore.getState().load();
    useAdsStore.getState().load();
    useSavedStore.getState().hydrate();
    useSessionStore.getState().hydrate();
    useThemeStore.getState().hydrate();
    useSoundStore.getState().hydrate();
    useIntroStore.getState().hydrate().then(() => {
      if (useIntroStore.getState().seen && !isPreview) useLocationStore.getState().locate();
    });
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style={mode === 'dark' && !splash ? 'light' : 'dark'} />
      <SystemBars>
        <SplashShowing.Provider value={splash}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="intro" options={{ animation: 'fade' }} />
          <Stack.Screen name="place/[id]" />
          <Stack.Screen name="review" />
          <Stack.Screen name="nickname" />
          <Stack.Screen name="auth" options={{ animation: 'none' }} />
        </Stack>
        </SplashShowing.Provider>
      </SystemBars>
      {splash ? <AnimatedSplash onDone={() => setSplash(false)} /> : null}
    </SafeAreaProvider>
  );
}
