import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, radius, useTheme } from '../theme';

/** color: 프로그램 칩 색 — 꺼지면 흰 바탕에 그 색 점, 켜지면 그 색으로 채움 */
type Props = { label: string; on?: boolean; dot?: string; color?: string; onPress: () => void };

/** 필터 칩 (전체 · 프로그램 · 정렬) */
export function Chip({ label, on = false, dot, color, onPress }: Props) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={[styles.chip, { backgroundColor: on ? (color ?? t.chipOn) : t.chip, borderColor: on ? (color ?? t.chipOn) : t.line }]}
    >
      {color && !on ? <View style={[styles.dot, { backgroundColor: color }]} /> : null}
      {dot ? <View style={[styles.dot, { backgroundColor: dot }]} /> : null}
      <Text style={[styles.text, { color: on ? t.onChipOn : t.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { height: 36, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { fontSize: font.small, fontWeight: '600' },
});
