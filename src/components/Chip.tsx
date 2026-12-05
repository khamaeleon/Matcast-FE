import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, radius, useTheme } from '../theme';

type Props = { label: string; on?: boolean; dot?: string; onPress: () => void };

/** 필터 칩 (전체 · 프로그램 · 반경 · 정렬) */
export function Chip({ label, on = false, dot, onPress }: Props) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={[styles.chip, { backgroundColor: on ? t.chipOn : t.chip, borderColor: on ? t.chipOn : t.line }]}
    >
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
