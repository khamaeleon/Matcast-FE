import { useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import type { ProgramInfo } from '../lib/programs';
import type { Suggestion } from '../lib/suggest';
import { cardShadow, floating, font, GUTTER, radius, tight, useTheme } from '../theme';
import { Icon } from './Icon';
import { SuggestList } from './SuggestList';

type Props = {
  query: string;
  onQuery: (v: string) => void;
  /** 검색창을 눌렀을 때 */
  onFocus?: () => void;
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

/**
 * 지도 탭 맨 위: 흰 검색 막대 아래에 카테고리(프로그램)를 하나씩 떠 있는 알약으로 옆으로 넘겨 고른다. 고른 알약은 귤색.
 * 검색창에 치는 동안에는 알약 자리에 검색 후보가 펼쳐진다.
 */
export function ChannelBar({ query, onQuery, onFocus, programs, info, total, selected, onSelect, loading, suggestions = [], onPick }: Props) {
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
      style={[styles.chip, cardShadow(t, 3), { backgroundColor: on ? t.brand : t.card }]}>
      <Text style={[styles.chipText, { color: on ? t.onBrand : t.text }]} numberOfLines={1}>{label}</Text>
      <Text style={[styles.count, { color: on ? t.onBrand : t.sub }]}>{count.toLocaleString()}</Text>
    </Pressable>
  );
  const suggesting = focused && query.trim().length > 0;
  return (
    <>
    <View style={[styles.bar, floating(t), { backgroundColor: t.card }]}>
        <Icon name="search" size={22} />
        <TextInput
          value={query}
          onChangeText={onQuery}
          placeholder="어디서 먹을까요?"
          placeholderTextColor={t.sub}
          accessibilityLabel="가게·지역·메뉴 검색"
          returnKeyType="search"
          onFocus={() => { setFocused(true); onFocus?.(); }}
          onBlur={() => setFocused(false)}
          style={[styles.input, { color: t.text }]}
        />
        {query ? (
          <Pressable onPress={() => onQuery('')} hitSlop={10} accessibilityLabel="검색어 지우기">
            <Icon name="close" size={20} color={t.sub} />
          </Pressable>
        ) : null}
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
  bar: { marginHorizontal: GUTTER, marginTop: 8, height: 52, borderRadius: radius.tile, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 },
  input: { flex: 1, fontSize: 16, fontWeight: '700', letterSpacing: tight.body, paddingVertical: 0 },
  chipsScroll: { marginTop: -4 },
  chips: { paddingHorizontal: GUTTER, paddingVertical: 8, gap: 8 },
  chipsPlaceholder: { height: 36 },
  chip: { height: 36, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 13, overflow: 'hidden' },
  chipText: { fontSize: font.small + 1, fontWeight: '800', letterSpacing: tight.body },
  count: { fontSize: font.tiny, fontWeight: '700' },
});
