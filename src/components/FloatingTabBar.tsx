import type { Tabs } from 'expo-router/js-tabs';
import { useEffect, useRef, type ComponentProps } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';

import { floatBar, floatBarShadow, useTheme } from '../theme';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

/** 떠 있는 탭 바 자체 높이 */
const BAR_H = 64;
/** 탭 바 바깥 여백 — 좌우·아래(화면 가장자리에서 띄운다, 채널 바와 같은 값) */
const MARGIN_X = floatBar.marginX;
const MARGIN_BOTTOM = floatBar.edge;
/** 화면 아래에서 탭 바가 차지하는 높이(바 + 아래 여백) — 각 탭 화면은 아래에 이만큼 여백을 둔다 */
export const TAB_BAR_HEIGHT = BAR_H + MARGIN_BOTTOM;

/** 누를 때 퍼지는 원의 크기(반지름) */
const RIPPLE_RADIUS = 34;

/**
 * 화면 가장자리에서 띄운 둥근 하단 탭 바(그림자로 떠 있는 느낌).
 * 누르면 메인색 원이 손가락 자리에서 퍼지고(안드로이드 기본 물결 — 휴대폰이 바로 그려서 늦지 않다),
 * 고른 탭은 아이콘·이름이 메인색으로 바로 바뀐다. (원이 솟는 '홈 파인' 움직임은 늦게 바뀌어 보여서 뺐다)
 */
export function FloatingTabBar({ state, descriptors, emitter, navigateToTab }: TabBarProps) {
  const t = useTheme();
  return (
    <View style={[styles.bar, floatBarShadow(t), { backgroundColor: t.card }]} accessibilityRole="tablist">
      {state.routes.map((route, i) => {
        const { options } = descriptors[route.key];
        const focused = i === state.index;
        const label = typeof options.title === 'string' ? options.title : route.name;
        const color = focused ? t.brand : t.sub;
        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };
        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            android_ripple={{ color: `${t.brand}40`, borderless: true, radius: RIPPLE_RADIUS, foreground: true }}
            style={styles.tab}
          >
            {options.tabBarIcon?.({ focused, color, size: 24 })}
            <Text style={[styles.label, { color, fontWeight: focused ? '900' : '700' }]} numberOfLines={1}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: BAR_H, marginHorizontal: MARGIN_X, marginBottom: MARGIN_BOTTOM, borderRadius: floatBar.radius, flexDirection: 'row',
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  label: { fontSize: 11, letterSpacing: -0.2 },
});

/**
 * 탭 바를 화면 위에 띄워 두는 자리.
 * - 지도 탭은 둘레를 비워 지도가 보이게, 나머지 탭은 테마 바탕색으로 채운다.
 * - 화면이 `tabBarStyle: { display: 'none' }` 를 주면(지도 탭에서 가게 상세가 열렸을 때) 아래로 내려 숨긴다.
 */
export function FloatingTabBarHost(props: TabBarProps) {
  const t = useTheme();
  const route = props.state.routes[props.state.index];
  const options = route ? props.descriptors[route.key]?.options : undefined;
  const hidden = StyleSheet.flatten(options?.tabBarStyle)?.display === 'none';
  const y = useRef(new Animated.Value(hidden ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(y, { toValue: hidden ? 1 : 0, duration: 180, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [hidden, y]);
  const translateY = y.interpolate({ inputRange: [0, 1], outputRange: [0, TAB_BAR_HEIGHT + 24] });
  return (
    <Animated.View
      style={[hostStyles.host, { backgroundColor: route?.name === 'index' ? 'transparent' : t.bg, transform: [{ translateY }] }]}
      pointerEvents={hidden ? 'none' : 'box-none'}
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
    >
      <FloatingTabBar {...props} />
    </Animated.View>
  );
}

const hostStyles = StyleSheet.create({
  // 탭 바를 화면 흐름에서 빼서 화면 위에 띄운다
  host: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
