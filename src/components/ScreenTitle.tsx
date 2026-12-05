import { StyleSheet, Text } from 'react-native';

import { font, useTheme } from '../theme';

export function ScreenTitle({ children }: { children: string }) {
  const t = useTheme();
  return <Text accessibilityRole="header" style={[styles.title, { color: t.text }]}>{children}</Text>;
}

const styles = StyleSheet.create({ title: { fontSize: font.title, fontWeight: '900' } });
