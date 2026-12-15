// 동작 기준: Lucian UX/UI Prompt #429 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#429
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, type ComponentProps } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';

import { matchRange, type Suggestion } from '../lib/suggest';
import { floatBar, floating, font, radius, tight, useTheme } from '../theme';

type Props = { query: string; items: Suggestion[]; onPick: (s: Suggestion) => void };

const ICON: Record<Suggestion['kind'], ComponentProps<typeof Ionicons>['name']> = {
  place: 'storefront-outline',
  region: 'location-outline',
  menu: 'restaurant-outline',
};
const KIND: Record<Suggestion['kind'], string> = { place: '가게', region: '지역', menu: '메뉴' };

/** 한 줄 — 위에서부터 차례로 톡톡 내려온다(모션 줄이기면 바로) */
function Row({ s, i, query, onPick }: { s: Suggestion; i: number; query: string; onPick: (s: Suggestion) => void }) {
  const t = useTheme();
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce) a.setValue(1);
      else Animated.timing(a, { toValue: 1, duration: 220, delay: i * 40, easing: Easing.out(Easing.back(1.6)), useNativeDriver: true }).start();
    }).catch(() => a.setValue(1));
  }, [a, i]);
  const r = matchRange(s.label, query);
  return (
    <Animated.View style={{ opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [-6, 0] }) }] }}>
      <Pressable
        onPress={() => onPick(s)}
        accessibilityRole="button"
        accessibilityLabel={`${KIND[s.kind]} ${s.label}, ${s.meta}`}
        style={({ pressed }) => [styles.row, pressed && { backgroundColor: t.brandSoft }]}
      >
        <View style={[styles.ic, { backgroundColor: s.kind === 'place' ? t.brandSoft : t.soft }]}>
          <Ionicons name={ICON[s.kind]} size={17} color={s.kind === 'place' ? t.accent : t.sub} />
        </View>
        <Text style={[styles.label, { color: t.text }]} numberOfLines={1}>
          {r ? (
            <>
              {s.label.slice(0, r[0])}
              <Text style={[styles.hit, { color: t.accent }]}>{s.label.slice(r[0], r[1])}</Text>
              {s.label.slice(r[1])}
            </>
          ) : s.label}
        </Text>
        <Text style={[styles.meta, { color: t.sub }]} numberOfLines={1}>{s.meta}</Text>
        {s.kind === 'place' ? <Ionicons name="navigate-outline" size={15} color={t.sub} /> : <Ionicons name="arrow-up-outline" size={15} color={t.sub} style={styles.fill} />}
      </Pressable>
    </Animated.View>
  );
}

/**
 * 채널 바 아래로 펼쳐지는 검색 후보(가게·지역·메뉴). 일치하는 글자는 굵은 주황.
 * 가게를 고르면 지도에서 그 가게로, 지역·메뉴를 고르면 그 말로 검색한다.
 */
export function SuggestList({ query, items, onPick }: Props) {
  const t = useTheme();
  if (!items.length) return null;
  return (
    <View style={[styles.box, floating(t), { backgroundColor: t.card }]} accessibilityRole="list" accessibilityLabel={`검색 후보 ${items.length}개`}>
      {items.map((s, i) => <Row key={`${s.kind}:${s.label}:${s.placeId ?? ''}`} s={s} i={i} query={query} onPick={onPick} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginHorizontal: floatBar.marginX, borderRadius: radius.card, paddingVertical: 6, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingHorizontal: 12 },
  ic: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1, fontSize: font.body, fontWeight: '700', letterSpacing: tight.body },
  hit: { fontWeight: '900' },
  meta: { maxWidth: '38%', fontSize: font.small },
  // 지역·메뉴는 '검색창에 채우기' — 왼쪽 위를 가리키는 화살표
  fill: { transform: [{ rotate: '-45deg' }] },
});
