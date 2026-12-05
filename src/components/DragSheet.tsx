import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Animated, PanResponder, ScrollView, StyleSheet, View } from 'react-native';

import { clampOffset, snapExpanded } from '../lib/sheet';
import { radius, useTheme } from '../theme';

type Props = {
  collapsedHeight: number;
  expandedHeight: number;
  expanded: boolean;
  onExpandedChange: (v: boolean) => void;
  /** 항상 보이는 손잡이 영역 — 여기를 끌어올리거나 누르면 펼친다 */
  header: ReactNode;
  /** 펼쳤을 때 보이는 내용(스크롤) */
  children: ReactNode;
  /** 손잡이(막대+header) 높이가 정해지거나 바뀔 때 — 접힌 높이를 여기에 맞추면 header 까지만 보인다 */
  onHeaderHeight?: (h: number) => void;
};

/** 위로 끌어올리는 하단 시트. 별도 네이티브 라이브러리 없이 Animated + PanResponder. */
export function DragSheet({ collapsedHeight, expandedHeight, expanded, onExpandedChange, header, children, onHeaderHeight }: Props) {
  const t = useTheme();
  const range = Math.max(expandedHeight - collapsedHeight, 0);
  const offset = useRef(new Animated.Value(expanded ? range : 0)).current;
  const current = useRef(expanded ? range : 0);
  const start = useRef(0);

  useEffect(() => {
    const to = expanded ? range : 0;
    current.current = to;
    Animated.spring(offset, { toValue: to, useNativeDriver: true, bounciness: 0, speed: 18 }).start();
  }, [expanded, range, offset]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dy) > 4,
        onPanResponderGrant: () => {
          offset.stopAnimation((v) => (start.current = v));
        },
        onPanResponderMove: (_e, g) => {
          const v = clampOffset(start.current - g.dy, range);
          current.current = v;
          offset.setValue(v);
        },
        onPanResponderRelease: (_e, g) => {
          const tapped = Math.abs(g.dy) < 6 && Math.abs(g.dx) < 6;
          const next = tapped ? current.current < range / 2 : snapExpanded({ offset: current.current, velocityY: g.vy, range });
          if (next === expanded) {
            // 상태가 그대로면 effect 가 안 돌므로 직접 제자리로
            Animated.spring(offset, { toValue: next ? range : 0, useNativeDriver: true, bounciness: 0, speed: 18 }).start();
            current.current = next ? range : 0;
          }
          onExpandedChange(next);
        },
      }),
    [range, expanded, offset, onExpandedChange],
  );

  const translateY = offset.interpolate({ inputRange: [0, range || 1], outputRange: [range, 0], extrapolate: 'clamp' });

  return (
    <Animated.View style={[styles.sheet, { height: expandedHeight, backgroundColor: t.card, transform: [{ translateY }] }]}>
      <View {...pan.panHandlers} onLayout={(e) => onHeaderHeight?.(Math.ceil(e.nativeEvent.layout.height))} accessibilityRole="adjustable" accessibilityLabel={expanded ? '가게 정보 접기' : '가게 정보 펼치기'}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onExpandedChange(e.nativeEvent.actionName === 'increment')}>
        <View style={[styles.handle, { backgroundColor: t.line }]} />
        {header}
      </View>
      <ScrollView scrollEnabled={expanded} contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: radius.card + 6, borderTopRightRadius: radius.card + 6,
    paddingHorizontal: 18, elevation: 12, shadowColor: '#000', shadowOpacity: 0.14, shadowRadius: 12, shadowOffset: { width: 0, height: -2 },
  },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginTop: 10, marginBottom: 10 },
  body: { paddingTop: 16, paddingBottom: 32 },
});
