import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Place } from '../api/places';
import { placeLine } from '../lib/carousel';
import { useRise } from '../lib/motion';
import { openPlace } from '../lib/nav';
import { cardShadow, display, font, radius, useTheme } from '../theme';
import { BroadcastPill } from './BroadcastPill';
import { FoodImage } from './FoodImage';
import { SaveButton } from './SaveButton';

type Props = { place: Place; distance: string | null; onPress?: () => void };

/** 가게 한 줄(프로그램 회차·MY) — 작은 음식 사진/그림 + 이름·지역·메뉴. 누르면 기본은 가게 상세 */
export function PlaceRow({ place, distance, onPress }: Props) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress ?? (() => openPlace(place.id))} style={styles.row} accessibilityRole="link">
      <FoodImage place={place} size="thumb" style={styles.rowTile} />
      <View style={styles.body}>
        <Text style={[styles.rowName, { color: t.text }]} numberOfLines={1}>{place.name}</Text>
        <Text style={[styles.sub, { color: t.sub }]} numberOfLines={1}>{placeLine(place)}</Text>
      </View>
      {distance ? <Text style={[styles.dist, { color: t.text }]}>{distance}</Text> : null}
    </Pressable>
  );
}

/**
 * 목록 탭의 큰 카드. big = 맨 위 카드(위에 넓은 사진/그림), 나머지는 왼쪽 정사각형 타일.
 * rise = 목록을 처음 열 때 떠오르는 차례(0부터). 없으면 바로 보인다.
 */
export function PlaceCard({ place, distance, onPress, big = false, rise }: Props & { big?: boolean; rise?: number }) {
  const t = useTheme();
  const riseStyle = useRise(rise !== undefined, (rise ?? 0) * 70);
  return (
    <Animated.View style={riseStyle}>
      <Pressable onPress={onPress ?? (() => openPlace(place.id))} accessibilityRole="link" style={[big ? styles.big : styles.card, cardShadow(t), { backgroundColor: t.card }]}>
        <FoodImage place={place} size={big ? 'large' : 'thumb'} style={big ? styles.bigTile : styles.tile} />
        <View style={[styles.foot, big && styles.bigFoot]}>
          <View style={styles.body}>
            <BroadcastPill place={place} />
            <Text style={[big ? styles.bigName : styles.name, { color: t.text }]} numberOfLines={big ? 2 : 1}>{place.name}</Text>
            <Text style={[styles.sub, { color: t.sub }]} numberOfLines={1}>
              {distance ? <Text style={[styles.dist, { color: t.text }]}>{distance}  </Text> : null}{placeLine(place)}
            </Text>
          </View>
          <SaveButton place={place} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, minHeight: 72 },
  rowTile: { width: 56, height: 56, borderRadius: radius.button },
  rowName: { ...display, fontSize: 18 },
  body: { flex: 1, gap: 4 },
  sub: { fontSize: font.small },
  dist: { fontSize: font.small, fontWeight: '800' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, paddingRight: 6, borderRadius: radius.card, marginBottom: 14 },
  tile: { width: 92, height: 92, borderRadius: radius.tile },
  name: { ...display, fontSize: 20 },
  big: { padding: 10, borderRadius: radius.card + 4, marginBottom: 14 },
  bigTile: { width: '100%', height: 172, borderRadius: radius.tile },
  bigName: { ...display, fontSize: 25 },
  foot: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
  bigFoot: { paddingLeft: 6, paddingTop: 12, paddingBottom: 4 },
});
