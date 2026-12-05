import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, radius, useTheme } from '../theme';
import { programIcon } from '../lib/programIcons';
import { ProgramIcon } from './ProgramIcon';

/**
 * color: 프로그램 칩 색 — 꺼지면 흰 바탕에 그 색 점(아이콘이 있으면 그 색 동그라미 안에 흰 아이콘), 켜지면 그 색으로 채움
 * programId: 프로그램 아이콘(lib/programIcons)
 */
type Props = { label: string; on?: boolean; dot?: string; color?: string; programId?: string; onPress: () => void };

/** 필터 칩 (전체 · 프로그램 · 정렬) */
export function Chip({ label, on = false, dot, color, programId, onPress }: Props) {
  const t = useTheme();
  const hasIcon = !!(programId && programIcon(programId));
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={[styles.chip, { backgroundColor: on ? (color ?? t.chipOn) : t.chip, borderColor: on ? (color ?? t.chipOn) : t.line }]}
    >
      {hasIcon && color ? (
        <View style={[styles.icon, { backgroundColor: on ? 'transparent' : color }]}>
          <ProgramIcon programId={programId!} size={14} color={t.onAccent} strokeWidth={2.4} />
        </View>
      ) : color && !on ? <View style={[styles.dot, { backgroundColor: color }]} /> : null}
      {dot ? <View style={[styles.dot, { backgroundColor: dot }]} /> : null}
      <Text style={[styles.text, { color: on ? t.onChipOn : t.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { height: 38, paddingHorizontal: 15, borderRadius: radius.pill, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  icon: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginLeft: -8 },
  text: { fontSize: font.small, fontWeight: '700' },
});
