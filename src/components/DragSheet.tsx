// 동작 기준: Lucian UX/UI Prompt #336 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#336
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, PanResponder, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { nextStop, projectSnap, rubberBand, SPRING } from '../lib/sheet';
import { radius, useTheme } from '../theme';

type Props = {
  /** 멈추는 '보이는 높이'들, 작은 것부터. 0 이면 숨김 (예: [0, 절반, 전체]) */
  stops: number[];
  index: number;
  onIndexChange: (i: number) => void;
  /** 늘 위에 보이는 머리 — 여기를 끌거나 손잡이를 누른다 */
  header: ReactNode;
  /** 펼친 내용. 맨 위 높이에서만 스크롤된다 */
  children: ReactNode;
  /** 보이는 높이를 따라가는 값 — 화면이 뒤 지도를 어둡게 하는 데 쓴다 */
  value?: Animated.Value;
  /** 스크린리더에 읽히는 높이 이름 */
  names?: string[];
};

/** 끝을 넘겨 끌 때 시트 아래가 비어 보이지 않게 아래로 더 그려 둔다 */
const OVERDRAW = 120;

/**
 * 세 높이에 멈추는 바텀 시트(별도 네이티브 라이브러리 없이 Animated + PanResponder).
 * 끄는 동안 손을 그대로 따라오고, 놓으면 그 속도로 0.2초 뒤를 내다봐 가장 가까운 높이로 스프링처럼 살짝 넘쳤다 멈춘다.
 * 끝을 넘겨 끌면 고무줄처럼 버티고, 손잡이를 누르면 한 단계씩 바뀐다. 모션 줄이기가 켜져 있으면 바로 그 자리로 간다.
 */
export function DragSheet({ stops, index, onIndexChange, header, children, value, names = ['닫힘', '절반', '전체'] }: Props) {
  const t = useTheme();
  const own = useRef(new Animated.Value(stops[index] ?? 0)).current;
  const v = value ?? own;
  const max = stops[stops.length - 1] ?? 0;
  const min = stops[0] ?? 0;
  const current = useRef(stops[index] ?? 0);
  const start = useRef(0);
  const dragEnd = useRef(0);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);

  const animateTo = useCallback((to: number) => {
    current.current = to;
    if (reduce) {
      v.setValue(to);
      return;
    }
    Animated.spring(v, { toValue: to, ...SPRING, useNativeDriver: true }).start();
  }, [v, reduce]);

  const target = stops[index] ?? 0;
  useEffect(() => {
    animateTo(target);
  }, [target, animateTo]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dy) > 4,
        // 손잡이(Pressable)를 누른 채 끌어도 시트가 가져간다
        onMoveShouldSetPanResponderCapture: (_e, g) => Math.abs(g.dy) > 4,
        onPanResponderGrant: () => {
          v.stopAnimation((x) => (start.current = x));
        },
        onPanResponderMove: (_e, g) => {
          const next = rubberBand(start.current - g.dy, min, max);
          current.current = next;
          v.setValue(next);
        },
        onPanResponderRelease: (_e, g) => {
          dragEnd.current = Date.now();
          const i = projectSnap(stops, current.current, -g.vy * 1000);
          if (i === index) animateTo(stops[i]); // 그대로면 effect 가 안 도니 직접 제자리로
          onIndexChange(i);
        },
        onPanResponderTerminate: () => animateTo(stops[index] ?? 0),
      }),
    [v, min, max, stops, index, animateTo, onIndexChange],
  );

  // 손잡이 누르기(끈 직후의 터치는 무시)
  const onHandle = () => {
    if (Date.now() - dragEnd.current < 350) return;
    onIndexChange(nextStop(index, stops.length));
  };

  // 보이는 높이 → 아래로 밀어 둘 거리 (위로 고무줄처럼 넘으면 음수)
  const translateY = Animated.subtract(max, v);

  return (
    <Animated.View
      style={[styles.sheet, { height: max + OVERDRAW, bottom: -OVERDRAW, backgroundColor: t.card, shadowColor: t.shadow, transform: [{ translateY }] }]}
      accessibilityLabel="가게 정보"
    >
      <View {...pan.panHandlers}>
        <Pressable
          onPress={onHandle}
          hitSlop={{ top: 6, bottom: 6, left: 30, right: 30 }}
          style={styles.grab}
          accessibilityRole="adjustable"
          accessibilityLabel={`시트 높이 바꾸기, 지금 ${names[index] ?? ''}`}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(e) =>
            onIndexChange(Math.max(0, Math.min(stops.length - 1, index + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))}
        >
          <View style={[styles.handle, { backgroundColor: t.line }]} />
        </Pressable>
        {header}
      </View>
      <ScrollView
        scrollEnabled={index === stops.length - 1}
        contentContainerStyle={[styles.body, { paddingBottom: 32 + OVERDRAW }]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute', left: 0, right: 0, borderTopLeftRadius: radius.card + 10, borderTopRightRadius: radius.card + 10,
    paddingHorizontal: 18, elevation: 16, shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: -4 },
  },
  grab: { alignSelf: 'center', paddingVertical: 10, paddingHorizontal: 20 },
  handle: { width: 40, height: 5, borderRadius: 3 },
  body: { paddingTop: 14 },
});
