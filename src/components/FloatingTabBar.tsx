import type { Tabs } from 'expo-router/js-tabs';
import { useEffect, useRef, type ComponentProps } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';

import { useReduceMotion } from '../lib/motion';
import { font, radius, tight, useTheme } from '../theme';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

/** 화면 아래에서 탭 바가 차지하는 높이 — 각 탭 화면은 아래에 이만큼 여백을 둔다 */
export const TAB_BAR_HEIGHT = 66;

/** 누를 때 퍼지는 원의 크기(반지름) */
const RIPPLE_RADIUS = 34;

/**
 * 화면 아래에 붙은 하단 탭 바(위 모서리만 둥글다).
 * 누르면 메인색 원이 손가락 자리에서 퍼지고(안드로이드 기본 물결 — 휴대폰이 바로 그려서 늦지 않다),
 * 고른 탭은 아이콘이 두 색, 이름이 진한 주황으로 바로 바뀐다. (원이 솟는 '홈 파인' 움직임은 늦게 바뀌어 보여서 뺐다)
 */
export function FloatingTabBar({ state, descriptors, emitter, navigateToTab }: TabBarProps) {
  const t = useTheme();
  return (
    <View style={[styles.bar, { backgroundColor: t.card, boxShadow: `0px -4px 14px ${t.hard}` }]} accessibilityRole="tablist">
      {state.routes.map((route, i) => {
        const { options } = descriptors[route.key];
        const focused = i === state.index;
        const label = typeof options.title === 'string' ? options.title : route.name;
        const color = focused ? t.accent : t.sub;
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
            {options.tabBarIcon?.({ focused, color, size: 26 })}
            <Text style={[styles.label, { color, fontWeight: focused ? '900' : '700' }]} numberOfLines={1}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: TAB_BAR_HEIGHT, borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card, flexDirection: 'row' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  label: { fontSize: font.tiny + 1, letterSpacing: tight.body },
});

/**
 * 탭 바를 화면 위에 겹쳐 두는 자리(둥근 모서리 밖으로 화면이 보인다).
 * - 화면이 `tabBarStyle: { display: 'none' }` 를 주면(지도 탭에서 가게 상세가 열렸을 때) 아래로 내려 숨긴다.
 */
export function FloatingTabBarHost(props: TabBarProps) {
  const route = props.state.routes[props.state.index];
  const options = route ? props.descriptors[route.key]?.options : undefined;
  const hidden = StyleSheet.flatten(options?.tabBarStyle)?.display === 'none';
  const y = useRef(new Animated.Value(hidden ? 1 : 0)).current;
  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) return y.setValue(hidden ? 1 : 0);
    Animated.timing(y, { toValue: hidden ? 1 : 0, duration: 180, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [hidden, y, reduce]);
  const translateY = y.interpolate({ inputRange: [0, 1], outputRange: [0, TAB_BAR_HEIGHT + 24] });
  return (
    <Animated.View
      style={[hostStyles.host, { transform: [{ translateY }] }]}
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
