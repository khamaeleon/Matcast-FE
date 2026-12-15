// 동작 기준: Lucian UX/UI Prompt #092 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#092
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';

import type { PlaceFilter, Relax } from '../lib/filter';
import { font, radius, tight, useTheme } from '../theme';

type Props = {
  title: string;
  sub?: string;
  suggestions: Relax[];
  onApply: (f: PlaceFilter) => void;
  /** 지도 위에 띄울 때(그림자 있는 카드) */
  floating?: boolean;
};

/**
 * 검색·채널 결과가 없을 때: 돋보기가 이리저리 훑고, '이 조건을 빼면 몇 곳'을 미리 센 버튼을 보여 준다.
 * 버튼을 누르면 그 조건으로 바로 바뀐다.
 */
export function EmptyResults({ title, sub, suggestions, onApply, floating }: Props) {
  const t = useTheme();
  const sweep = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce) return;
      loop = Animated.loop(Animated.sequence([
        Animated.timing(sweep, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(sweep, { toValue: -1, duration: 1200, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(sweep, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.delay(600),
      ]));
      loop.start();
    }).catch(() => {});
    return () => loop?.stop();
  }, [sweep]);

  const translateX = sweep.interpolate({ inputRange: [-1, 1], outputRange: [-10, 10] });
  const rotate = sweep.interpolate({ inputRange: [-1, 1], outputRange: ['-12deg', '12deg'] });

  return (
    <View style={[styles.box, floating && [styles.floating, { backgroundColor: t.card, shadowColor: t.shadow }]]} accessibilityLiveRegion="polite">
      <View style={[styles.art, { backgroundColor: t.brandSoft }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Animated.View style={{ transform: [{ translateX }, { rotate }] }}>
          <Ionicons name="search" size={26} color={t.accent} />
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
                  <Ionicons name="arrow-forward" size={16} color={pressed ? t.onBrand : t.accent} />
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
  floating: {
    marginHorizontal: 16, marginBottom: 14, borderRadius: radius.card, paddingVertical: 18,
    elevation: 8, shadowOpacity: 0.14, shadowRadius: 18, shadowOffset: { width: 0, height: 8 },
  },
  art: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  title: { fontSize: font.h2, fontWeight: '900', letterSpacing: tight.h2, textAlign: 'center' },
  sub: { fontSize: font.small, textAlign: 'center' },
  list: { alignSelf: 'stretch', gap: 8, marginTop: 10 },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 46, borderRadius: radius.button, paddingHorizontal: 14 },
  btnText: { flex: 1, fontSize: font.body, fontWeight: '800', letterSpacing: tight.body },
  count: { fontSize: font.small, fontWeight: '800' },
});
