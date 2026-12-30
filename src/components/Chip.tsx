import { Pressable, StyleSheet, Text } from 'react-native';

import { cardShadow, font, radius, useTheme } from '../theme';

type Props = { label: string; on?: boolean; onPress: () => void };

/** 고르는 알약(정렬·테마). 고르면 귤색 */
export function Chip({ label, on = false, onPress }: Props) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }}
      style={[styles.chip, cardShadow(t, 3), { backgroundColor: on ? t.brand : t.card }]}>
      <Text style={[styles.text, { color: on ? t.onBrand : t.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { height: 38, paddingHorizontal: 15, borderRadius: radius.pill, justifyContent: 'center' },
  text: { fontSize: font.small + 1, fontWeight: '700' },
});
