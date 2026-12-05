import { StyleSheet, Text, View } from 'react-native';

import type { ProgramBadge } from '../api/places';

/** 가게가 나온 프로그램들을 색 알약으로 */
export function ProgramBadges({ programs }: { programs: ProgramBadge[] }) {
  return (
    <View style={styles.row}>
      {programs.map((p) => (
        <View key={p.id} style={[styles.badge, { backgroundColor: p.color }]}>
          <Text style={styles.text}>{p.shortName}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  badge: { borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3 },
  text: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});
