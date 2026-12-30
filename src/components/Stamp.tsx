import { Animated, StyleSheet, Text } from 'react-native';

import { useStamp } from '../lib/motion';
import { display, useTheme } from '../theme';

/** '가봤어요' 도장 — 대표 이미지에 쾅 찍히고 계속 남는다. 취소하면 바로 사라진다. 상태는 버튼이 읽어 주므로 읽지 않는다 */
export function Stamp({ on, size }: { on: boolean; size: number }) {
  const t = useTheme();
  const press = useStamp(on);
  if (!on) return null;
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.stamp, { width: size, height: size, borderRadius: size / 2, borderWidth: size / 18, borderColor: t.accent, backgroundColor: t.card }, press]}
    >
      <Text allowFontScaling={false} style={[styles.text, { color: t.accent, fontSize: size * 0.22, lineHeight: size * 0.25 }]}>{'가봤\n어요'}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stamp: { alignItems: 'center', justifyContent: 'center' },
  text: { ...display, textAlign: 'center' },
});
