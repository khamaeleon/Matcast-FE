import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { EMPTY_BOWL } from '../art/food';
import { cardShadow, display, font, radius, tight, useTheme } from '../theme';

type Props = { title: string; sub?: string; action?: { label: string; onPress: () => void } };

/** 보여 줄 것이 없을 때: 빈 그릇 + 무엇을 하면 채워지는지 + (있으면) 바로 할 수 있는 버튼 */
export function EmptyBowl({ title, sub, action }: Props) {
  const t = useTheme();
  return (
    <View style={styles.box}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><SvgXml xml={EMPTY_BOWL} width={132} height={110} /></View>
      <Text style={[styles.title, { color: t.text }]}>{title}</Text>
      {sub ? <Text style={[styles.sub, { color: t.sub }]}>{sub}</Text> : null}
      {action ? (
        <Pressable onPress={action.onPress} accessibilityRole="button" style={[styles.btn, cardShadow(t, 4), { backgroundColor: t.brand }]}>
          <Text style={[styles.btnText, { color: t.onBrand }]}>{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: 6, paddingHorizontal: 20, paddingVertical: 28 },
  title: { ...display, fontSize: 21, textAlign: 'center', marginTop: 6 },
  sub: { fontSize: font.small + 1, lineHeight: 21, textAlign: 'center' },
  btn: { minHeight: 46, borderRadius: radius.pill, paddingHorizontal: 22, justifyContent: 'center', marginTop: 12 },
  btnText: { fontSize: font.body, fontWeight: '800', letterSpacing: tight.body },
});
