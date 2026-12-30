import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { FloatingTabBarHost } from '../../src/components/FloatingTabBar';
import { Icon, type IconName } from '../../src/components/Icon';
import { useIntroStore } from '../../src/store/intro';
import { useTheme } from '../../src/theme';

const icon = (name: IconName) =>
  function TabIcon({ focused, size }: { focused: boolean; size: number }) {
    const t = useTheme();
    // 고른 탭만 두 색, 나머지는 옅은 두 색
    return <Icon name={name} size={size} color={focused ? t.icon : t.iconMuted} accent={focused ? t.iconAccent : t.iconMutedAccent} />;
  };

/** 하단 탭: 지도 · 목록 · 프로그램 · MY. 탭 바는 화면 아래에 붙은 막대(FloatingTabBar)로, 화면 위에 겹쳐 있다 */
export default function TabsLayout() {
  const t = useTheme();
  // 처음 켠 사람은 소개 화면부터(본 기록을 읽는 중이면 잠깐 아무것도 그리지 않는다)
  const seen = useIntroStore((s) => s.seen);
  if (seen === null) return null;
  if (!seen) return <Redirect href="/intro" />;
  return (
    <Tabs
      // 시스템 영역은 루트(SystemBars)에서 이미 비워 뒀으니 탭 바가 또 더하지 않게 한다
      safeAreaInsets={{ top: 0, bottom: 0, left: 0, right: 0 }}
      screenOptions={{
        headerShown: false,
        // 화면이 탭 바 밑까지 이어지게(둥근 위 모서리로 화면이 보이게) — 각 화면은 아래에 TAB_BAR_HEIGHT 만큼 여백을 둔다
        sceneStyle: { backgroundColor: t.bg },
      }}
      tabBar={(props) => <FloatingTabBarHost {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: '지도', tabBarIcon: icon('map') }} />
      <Tabs.Screen name="list" options={{ title: '목록', tabBarIcon: icon('list') }} />
      <Tabs.Screen name="programs" options={{ title: '프로그램', tabBarIcon: icon('tv') }} />
      <Tabs.Screen name="my" options={{ title: 'MY', tabBarIcon: icon('my') }} />
    </Tabs>
  );
}

