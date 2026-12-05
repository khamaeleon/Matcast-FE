import { StyleSheet, Text, View } from 'react-native';

import { font, tight, useTheme } from '../theme';

/** 화면 큰 제목(굵고 자간 좁게) + 한 줄 설명 */
export function ScreenTitle({ children, sub }: { children: string; sub?: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 4 }}>
      <Text accessibilityRole="header" style={[styles.title, { color: t.text }]}>{children}</Text>
      {sub ? <Text style={[styles.sub, { color: t.sub }]}>{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: font.hero, fontWeight: '900', letterSpacing: tight.hero },
  sub: { fontSize: font.body, fontWeight: '500', letterSpacing: tight.body },
});
