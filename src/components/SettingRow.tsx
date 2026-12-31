import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font, tight, useTheme } from '../theme';

/** MY '설정' 칸의 한 줄 */
export function SettingRow({ label, value, line, children }: { label: string; value?: string; line?: boolean; children?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={[styles.row, line && { borderTopWidth: 1, borderColor: t.line }]}>
      <Text style={[styles.label, { color: t.text }]}>{label}</Text>
      {value ? <Text style={[styles.value, { color: t.sub }]}>{value}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 9, flexWrap: 'wrap', alignContent: 'center' },
  label: { fontSize: font.body, fontWeight: '700', letterSpacing: tight.body },
  value: { fontSize: font.small },
});
