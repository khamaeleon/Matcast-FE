import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Place } from '../api/places';
import { episodeLabel, winnerPrograms } from '../lib/links';
import { openPlace } from '../lib/nav';
import { font, useTheme } from '../theme';
import { ProgramBadges } from './ProgramBadges';

/** 목록·프로그램·MY 에서 쓰는 가게 한 줄. 누르면 기본은 가게 상세, onPress 를 주면 그 동작. */
export function PlaceRow({ place, distance, onPress }: { place: Place; distance: string | null; onPress?: () => void }) {
  const t = useTheme();
  const a = place.appearances[0];
  const sub = a ? [episodeLabel(a), a.menu].filter(Boolean).join(' · ') : (place.address ?? '');
  return (
      <Pressable onPress={onPress ?? (() => openPlace(place.id))} style={[styles.row, { borderColor: t.line }]} accessibilityRole="link">
        <View style={{ flex: 1, gap: 4 }}>
          {/* 지도 시트와 같은 모양: 가게 이름 오른쪽에 작은 프로그램 뱃지, 1등은 그 프로그램 뱃지 꼭지 */}
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: t.text }]} numberOfLines={1}>{place.name}</Text>
            <ProgramBadges programs={place.programs} small winners={winnerPrograms(place)} />
          </View>
          <Text style={[styles.sub, { color: t.sub }]} numberOfLines={1}>{sub}</Text>
        </View>
        {distance ? <Text style={[styles.dist, { color: t.text }]}>{distance}</Text> : null}
      </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, minHeight: 72 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 4 },
  name: { flexShrink: 1, fontSize: 16, fontWeight: '700' },
  sub: { fontSize: font.small },
  dist: { fontSize: font.small, fontWeight: '700' },
});
