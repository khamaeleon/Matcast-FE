// 동작 기준: Lucian UX/UI Prompt #092 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#092
import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { EMPTY_BOWL } from '../art/food';
import type { PlaceFilter, Relax } from '../lib/filter';
import { useReduceMotion } from '../lib/motion';
import { display, floating as floatingShadow, font, GUTTER, radius, tight, useTheme } from '../theme';
import { Icon } from './Icon';

type Props = {
  title: string;
  sub?: string;
  suggestions: Relax[];
  onApply: (f: PlaceFilter) => void;
  /** 지도 위에 띄울 때(그림자 있는 카드) */
  floating?: boolean;
};

/**
 * 검색·채널 결과가 없을 때: 돋보기가 빈 그릇 위를 훑고, '이 조건을 빼면 몇 곳'을 미리 센 버튼을 보여 준다.
 * 버튼을 누르면 그 조건으로 바로 바뀐다.
 */
export function EmptyResults({ title, sub, suggestions, onApply, floating }: Props) {
  const t = useTheme();
  const sweep = useRef(new Animated.Value(0)).current;

  const reduce = useReduceMotion();
  useEffect(() => {
    if (reduce) return sweep.setValue(0);
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(sweep, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(sweep, { toValue: -1, duration: 1200, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(sweep, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.delay(600),
    ]));
    loop.start();
    return () => loop.stop();
  }, [sweep, reduce]);

  const translateX = sweep.interpolate({ inputRange: [-1, 1], outputRange: [-22, 22] });
  const rotate = sweep.interpolate({ inputRange: [-1, 1], outputRange: ['-12deg', '12deg'] });

  return (
    <View style={[styles.box, floating && [styles.floating, floatingShadow(t), { backgroundColor: t.card }]]} accessibilityLiveRegion="polite">
      <View style={styles.art} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <SvgXml xml={EMPTY_BOWL} width={96} height={80} />
        <Animated.View style={[styles.lens, { transform: [{ translateX }, { rotate }] }]}>
          <Icon name="search" size={44} />
        </Animated.View>
      </View>
      <Text style={[styles.title, { color: t.text }]}>{title}</Text>
      {sub ? <Text style={[styles.sub, { color: t.sub }]}>{sub}</Text> : null}
      {suggestions.length ? (
        <View style={styles.list}>
          {suggestions.map((s) => (
            <Pressable
              key={s.label}
              onPress={() => onApply(s.filter)}
              accessibilityRole="button"
              accessibilityLabel={`${s.label}, ${s.count}곳 보기`}
              style={({ pressed }) => [styles.btn, { backgroundColor: pressed ? t.brand : t.brandSoft }]}
            >
              {({ pressed }) => (
                <>
                  <Text style={[styles.btnText, { color: pressed ? t.onBrand : t.text }]} numberOfLines={1}>{s.label}</Text>
                  <Text style={[styles.count, { color: pressed ? t.onBrand : t.accent }]}>{s.count.toLocaleString()}곳</Text>
                  <Icon name="arrow" size={16} color={pressed ? t.onBrand : t.accent} />
                </>
              )}
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: 6, paddingHorizontal: 18, paddingVertical: 22 },
  floating: { marginHorizontal: GUTTER, marginBottom: 16, borderRadius: radius.card, paddingVertical: 18 },
  art: { width: 150, height: 80, alignItems: 'center', justifyContent: 'center' },
  lens: { position: 'absolute', top: 34 },
  title: { ...display, fontSize: font.h2 + 1, textAlign: 'center' },
  sub: { fontSize: font.small, textAlign: 'center' },
  list: { alignSelf: 'stretch', gap: 8, marginTop: 10 },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 46, borderRadius: radius.button, paddingHorizontal: 14 },
  btnText: { flex: 1, fontSize: font.body, fontWeight: '800', letterSpacing: tight.body },
  count: { fontSize: font.small, fontWeight: '800' },
});
