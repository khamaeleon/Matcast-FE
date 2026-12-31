import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { display, font, tight, useTheme } from '../theme';

/** 화면 큰 제목(Jua) + 한 줄 설명. right 는 제목과 같은 줄 오른쪽 */
export function ScreenTitle({ children, sub, right }: { children: string; sub?: string; right?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ gap: 4 }}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={[styles.title, !right && { flexShrink: 1 }, { color: t.text }]}>{children}</Text>
        {right}
      </View>
      {sub ? <Text style={[styles.sub, { color: t.sub }]}>{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14 },
  title: { ...display, fontSize: font.hero },
  sub: { fontSize: font.body, fontWeight: '500', letterSpacing: tight.body },
});
