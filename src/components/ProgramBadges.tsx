import { StyleSheet, Text, View } from 'react-native';

import type { ProgramBadge } from '../api/places';

/** 가게가 나온 프로그램들을 색 알약으로 */
export function ProgramBadges({ programs, small }: { programs: ProgramBadge[]; small?: boolean }) {
  return (
    <View style={[styles.row, small && styles.rowSmall]}>
      {programs.map((p) => (
        <View key={p.id} style={[styles.badge, small && styles.badgeSmall, { backgroundColor: p.color }]}>
          <Text style={[styles.text, small && styles.textSmall]}>{p.shortName}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  badge: { borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 },
  text: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  rowSmall: { flexWrap: 'nowrap', gap: 4 },
  badgeSmall: { paddingHorizontal: 6, paddingVertical: 1 },
  textSmall: { fontSize: 10 },
});
