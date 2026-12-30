import { useEffect, useRef } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import type { Place } from '../api/places';
import { broadcastPill, placeLine } from '../lib/carousel';
import { useReduceMotion } from '../lib/motion';
import { display, floating, font, GUTTER, radius, useTheme } from '../theme';
import { BroadcastPill } from './BroadcastPill';
import { FoodImage } from './FoodImage';

/** 카드 한 장 높이(+ 위아래 여백) — 지도 화면이 내 위치 버튼 자리를 잡을 때 쓴다 */
export const CAROUSEL_HEIGHT = 144;
const GAP = 10;
const SIDE = GUTTER;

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
 * 지도 아래 가게 카드: 왼쪽에 음식 사진/그림, 오른쪽에 방송 배지·이름·지역과 메뉴·거리.
 * 옆으로 넘기면 가운데 온 가게가 선택되고 지도가 따라가며, 핀을 고르면 그 카드로 넘어간다.
 */
export function PlaceCarousel({ places, selectedId, distanceOf, onSelect, onOpen }: Props) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const cardW = width - SIDE * 2 - 28; // 다음 카드가 오른쪽에 살짝 보이게
  const step = cardW + GAP;
  const list = useRef<FlatList<Place>>(null);
  const shown = useRef<number | null>(null);
  const reduce = useReduceMotion();

  // 핀·목록에서 가게를 고르면 그 카드로 넘긴다(넘겨서 고른 경우는 이미 그 자리)
  useEffect(() => {
    if (selectedId === null || selectedId === shown.current) return;
    const i = places.findIndex((p) => p.id === selectedId);
    if (i < 0) return;
    shown.current = selectedId;
    list.current?.scrollToOffset({ offset: i * step, animated: !reduce });
  }, [selectedId, places, step, reduce]);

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
        const dist = distanceOf(p);
        return (
          <Pressable
            onPress={() => onOpen(p)}
            accessibilityRole="button"
            accessibilityLabel={[p.name, broadcastPill(p), placeLine(p), dist, '눌러서 자세히 보기'].filter(Boolean).join(', ')}
            style={[styles.card, floating(t), { width: cardW, marginRight: index === places.length - 1 ? 0 : GAP, backgroundColor: t.card }]}
          >
            <FoodImage place={p} size="thumb" style={styles.tile} drop={on} />
            <View style={styles.body}>
              <BroadcastPill place={p} />
              <Text style={[styles.name, { color: t.text }]} numberOfLines={1}>{p.name}</Text>
              <Text style={[styles.meta, { color: t.sub }]} numberOfLines={1}>{placeLine(p)}</Text>
              {dist ? <Text style={[styles.dist, { color: t.text }]}>{dist}</Text> : null}
            </View>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 0 },
  row: { paddingHorizontal: SIDE, paddingTop: 6, paddingBottom: 18 },
  card: { height: 120, borderRadius: radius.card, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 13 },
  tile: { width: 100, height: 100, borderRadius: radius.tile },
  body: { flex: 1, gap: 4, paddingRight: 6 },
  name: { ...display, fontSize: 22 },
  meta: { fontSize: font.small },
  dist: { fontSize: font.small, fontWeight: '800' },
});
