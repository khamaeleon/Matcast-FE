import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import type { ProgramInfo } from '../lib/programs';
import type { Suggestion } from '../lib/suggest';
import { floatBar, floatBarShadow, font, radius, tight, useTheme } from '../theme';
import { SuggestList } from './SuggestList';

type Props = {
  query: string;
  onQuery: (v: string) => void;
  programs: { id: string; name: string }[];
  info: Map<string, ProgramInfo>;
  total: number;
  selected: string | null;
  onSelect: (id: string | null) => void;
  /** 가게를 아직 못 받았을 때 — 채널 줄 대신 빈 자리 */
  loading?: boolean;
  /** 검색창에 치는 동안 아래로 펼칠 후보(가게·지역·메뉴) */
  suggestions?: Suggestion[];
  onPick?: (s: Suggestion) => void;
};

/** 카테고리 알약 그림자 — 막대보다 작고 가볍게 */
const chipShadow = (shadowColor: string) => ({
  elevation: 4, shadowColor, shadowOpacity: 0.14, shadowRadius: 6, shadowOffset: { width: 0, height: 2 },
});

/**
 * 지도 탭 맨 위: 갈색 검색 막대(ON AIR 점 + 검색, 하단 탭 바처럼 띄운 둥근 막대) 아래에
 * 카테고리(프로그램)를 하나씩 떠 있는 알약으로 옆으로 넘겨 고른다. 고른 알약은 메인색(귤색)으로 채운다.
 * 검색창에 치는 동안에는 알약 자리에 검색 후보가 펼쳐진다.
 */
export function ChannelBar({ query, onQuery, programs, info, total, selected, onSelect, loading, suggestions = [], onPick }: Props) {
  const t = useTheme();
  // 검색창을 누르고 있는 동안만 후보를 펼친다. 고르면 키보드와 함께 접는다
  const [focused, setFocused] = useState(false);
  const pick = (s: Suggestion) => {
    Keyboard.dismiss();
    setFocused(false);
    onPick?.(s);
  };
  const chip = (key: string, on: boolean, label: string, count: number, onPress: () => void) => (
    <Pressable key={key} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: on }}
      accessibilityLabel={`${label} ${count}곳`}
      android_ripple={{ color: `${t.brand}40`, borderless: false }}
      style={[styles.chip, chipShadow(t.shadow), { backgroundColor: on ? t.brand : t.card }]}>
      <Text style={[styles.chipText, { color: on ? t.onBrand : t.text }]} numberOfLines={1}>{label}</Text>
      <Text style={[styles.count, { color: on ? t.onBrand : t.sub }]}>{count.toLocaleString()}</Text>
    </Pressable>
  );
  const suggesting = focused && query.trim().length > 0;
  return (
    <>
    <View style={[styles.bar, floatBarShadow(t), { backgroundColor: t.bar }]}>
      <View style={styles.onAir} accessibilityElementsHidden importantForAccessibility="no">
        <View style={[styles.dot, { backgroundColor: t.onAir }]} />
        <Text style={[styles.onAirText, { color: t.onBar }]}>ON AIR</Text>
      </View>
      <View style={[styles.field, { backgroundColor: t.barField }]}>
        <Ionicons name="search" size={17} color={t.barSub} />
        <TextInput
          value={query}
          onChangeText={onQuery}
          placeholder="어디서 먹을까요?"
          placeholderTextColor={t.barSub}
          accessibilityLabel="가게·지역·메뉴 검색"
          returnKeyType="search"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, { color: t.onBar }]}
        />
        {query ? (
          <Pressable onPress={() => onQuery('')} hitSlop={10} accessibilityLabel="검색어 지우기">
            <Ionicons name="close-circle" size={18} color={t.barSub} />
          </Pressable>
        ) : null}
      </View>
    </View>
    {suggesting ? (
      <SuggestList query={query} items={suggestions} onPick={pick} />
    ) : loading ? (
      <View style={styles.chipsPlaceholder} />
    ) : (
      // 알약 그림자가 잘리지 않게 위아래로 여유를 둔다
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} accessibilityRole="tablist" style={styles.chipsScroll}>
        {chip('all', selected === null, '전체', total, () => onSelect(null))}
        {programs.map((pr) => {
          const i = info.get(pr.id);
          const on = selected === pr.id;
          return chip(pr.id, on, i?.shortName ?? pr.name, i?.count ?? 0, () => onSelect(on ? null : pr.id));
        })}
      </ScrollView>
    )}
    </>
  );
}

const styles = StyleSheet.create({
  bar: {
    marginHorizontal: floatBar.marginX, marginTop: floatBar.edge - 4, borderRadius: floatBar.radius,
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10,
  },
  onAir: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  onAirText: { fontSize: font.tiny, fontWeight: '900', letterSpacing: 0.6 },
  field: { flex: 1, height: 40, borderRadius: radius.button, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12 },
  input: { flex: 1, fontSize: font.body, fontWeight: '700', letterSpacing: tight.body, paddingVertical: 0 },
  chipsScroll: { marginTop: -6 },
  chips: { paddingHorizontal: floatBar.marginX, paddingVertical: 8, gap: 8 },
  chipsPlaceholder: { height: 36 },
  chip: { height: 36, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 13, overflow: 'hidden' },
  chipText: { fontSize: font.small + 1, fontWeight: '800', letterSpacing: tight.body },
  count: { fontSize: font.tiny, fontWeight: '700' },
});
