import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import type { Place } from '../api/places';
import { broadcastLine, broadcastParts, headlineAppearance } from '../lib/carousel';
import { categoryLabel } from '../lib/links';
import { floating, font, radius, tight, useTheme } from '../theme';
import { ProgramNameTag } from './ProgramName';

/** 카드 한 장 높이(+ 위아래 여백) — 지도 화면이 내 위치 버튼 자리를 잡을 때 쓴다 */
export const CAROUSEL_HEIGHT = 128;
const GAP = 10;
const SIDE = 16;

type Props = {
  places: Place[];
  selectedId: number | null;
  distanceOf: (p: Place) => string | null;
  /** 카드를 넘겨 다른 가게가 가운데 왔을 때 */
  onSelect: (p: Place) => void;
  /** 카드를 눌렀을 때 — 가게 상세를 연다 */
  onOpen: (p: Place) => void;
};

/**
 * 지도 아래 가게 카드(시안 A 의 카드 넘기기 + 시안 C 의 방송 정보 머리줄).
 * 옆으로 넘기면 가운데 온 가게가 선택되고 지도가 따라가며, 핀을 고르면 그 카드로 넘어간다.
 */
export function PlaceCarousel({ places, selectedId, distanceOf, onSelect, onOpen }: Props) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const cardW = width - SIDE * 2 - 28; // 다음 카드가 오른쪽에 살짝 보이게
  const step = cardW + GAP;
  const list = useRef<FlatList<Place>>(null);
  const shown = useRef<number | null>(null);

  // 핀·목록에서 가게를 고르면 그 카드로 넘긴다(넘겨서 고른 경우는 이미 그 자리)
  useEffect(() => {
    if (selectedId === null || selectedId === shown.current) return;
    const i = places.findIndex((p) => p.id === selectedId);
    if (i < 0) return;
    shown.current = selectedId;
    list.current?.scrollToOffset({ offset: i * step, animated: true });
  }, [selectedId, places, step]);

  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / step);
    const p = places[Math.min(Math.max(i, 0), places.length - 1)];
    if (!p || p.id === selectedId) return;
    shown.current = p.id;
    onSelect(p);
  };

  return (
    <FlatList
      ref={list}
      data={places}
      horizontal
      keyExtractor={(p) => String(p.id)}
      showsHorizontalScrollIndicator={false}
      snapToInterval={step}
      decelerationRate="fast"
      contentContainerStyle={styles.row}
      getItemLayout={(_d, i) => ({ length: step, offset: step * i, index: i })}
      onMomentumScrollEnd={onEnd}
      style={styles.list}
      renderItem={({ item: p, index }) => {
        const on = p.id === selectedId;
        const ap = headlineAppearance(p);
        const won = ap?.rank === 1;
        const meta = [categoryLabel(p.category), ap?.menu].filter(Boolean).join(' · ');
        const dist = distanceOf(p);
        return (
          <Pressable
            onPress={() => onOpen(p)}
            accessibilityRole="button"
            accessibilityLabel={`${p.name}${won ? ' 1등' : ''}, ${broadcastLine(p) ?? ''}${dist ? `, ${dist}` : ''}. 눌러서 자세히 보기`}
            style={[styles.card, floating(t), {
              width: cardW, marginRight: index === places.length - 1 ? 0 : GAP,
              backgroundColor: t.card, borderColor: on ? t.text : t.line,
            }]}
          >
            <View style={styles.head}>
              {(() => {
                const b = broadcastParts(p);
                return b ? (
                  <>
                    <ProgramNameTag name={b.program} color={b.color} />
                    <Text style={[styles.broadcast, { color: t.accent }]} numberOfLines={1}>{b.episode}</Text>
                  </>
                ) : <Text style={[styles.broadcast, { color: t.sub }]}>방송 정보 없음</Text>;
              })()}
              {p.programs.length > 1 ? <Text style={[styles.more, { color: t.sub }]}>+{p.programs.length - 1}</Text> : null}
            </View>
            <View style={styles.nameRow}>
              <Text style={[styles.name, { color: t.text }]} numberOfLines={1}>{p.name}</Text>
              {won ? <Text style={[styles.win, { backgroundColor: t.win, color: t.onWin }]}>1등</Text> : null}
            </View>
            <View style={styles.foot}>
              <Text style={[styles.meta, { color: t.sub }]} numberOfLines={1}>{meta || ' '}</Text>
              {dist ? <Text style={[styles.dist, { color: t.text }]}>{dist}</Text> : null}
              <Ionicons name="chevron-forward" size={16} color={t.sub} />
            </View>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 0 },
  row: { paddingHorizontal: SIDE, paddingTop: 6, paddingBottom: 14 },
  card: { borderRadius: radius.card, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 12, gap: 5 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  broadcast: { flexShrink: 1, fontSize: font.small, fontWeight: '700' },
  more: { fontSize: font.tiny, fontWeight: '700' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { flexShrink: 1, fontSize: 20, fontWeight: '900', letterSpacing: tight.h2 },
  win: { fontSize: font.tiny, fontWeight: '900', borderRadius: 5, paddingHorizontal: 5, paddingVertical: 1, overflow: 'hidden' },
  foot: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  meta: { flex: 1, fontSize: font.small },
  dist: { fontSize: font.small, fontWeight: '800' },
});
