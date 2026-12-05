import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import { useTheme } from '../../src/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];
const icon = (name: IconName) =>
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Ionicons name={name} color={color as string} size={size} />;
  };

/** 하단 탭: 지도 · 목록 · 프로그램 · MY */
export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      // 시스템 영역은 루트(SystemBars)에서 이미 비워 뒀으니 탭 바가 또 더하지 않게 한다
      safeAreaInsets={{ top: 0, bottom: 0, left: 0, right: 0 }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.sub,
        tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: '지도', tabBarIcon: icon('map-outline') }} />
      <Tabs.Screen name="list" options={{ title: '목록', tabBarIcon: icon('list') }} />
      <Tabs.Screen name="programs" options={{ title: '프로그램', tabBarIcon: icon('tv-outline') }} />
      <Tabs.Screen name="my" options={{ title: 'MY', tabBarIcon: icon('person-outline') }} />
    </Tabs>
  );
}
