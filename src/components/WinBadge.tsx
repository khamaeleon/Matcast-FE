import { StyleSheet, Text } from 'react-native';

import { font, radius, useTheme } from '../theme';

/** 그 회차의 '또 갈 집'(1등) */
export function WinBadge() {
  const t = useTheme();
  return <Text style={[styles.badge, { backgroundColor: t.win, color: t.onWin }]}>1등</Text>;
}

const styles = StyleSheet.create({
  badge: { fontSize: font.tiny, fontWeight: '800', borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2, overflow: 'hidden' },
});
