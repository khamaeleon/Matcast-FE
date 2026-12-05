import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Place } from '../api/places';
import { episodeLabel, winnerPrograms } from '../lib/links';
import { openPlace } from '../lib/nav';
import { programIcon } from '../lib/programIcons';
import { font, radius, tight, useTheme } from '../theme';
import { ProgramBadges } from './ProgramBadges';
import { ProgramIcon } from './ProgramIcon';

type Props = { place: Place; distance: string | null; onPress?: () => void; card?: boolean };

/**
 * 가게 한 줄(목록·프로그램·MY). 누르면 기본은 가게 상세, onPress 를 주면 그 동작.
 * card = 목록 탭의 큰 카드(시안 E): 오른쪽에 첫 프로그램 색 블록 + 아이콘.
 */
export function PlaceRow({ place, distance, onPress, card = false }: Props) {
  const t = useTheme();
  const a = place.appearances[0];
  const first = place.programs[0];
  const subParts = a ? [episodeLabel(a), a.menu].filter(Boolean) : [place.address ?? ''];
  const press = onPress ?? (() => openPlace(place.id));

  if (card) {
    return (
      <Pressable onPress={press} accessibilityRole="link" style={[styles.card, { borderColor: t.line, backgroundColor: t.card }]}>
        <View style={{ flex: 1, gap: 5 }}>
          <View style={styles.nameRow}>
            <Text style={[styles.cardName, { color: t.text }]} numberOfLines={1}>{place.name}</Text>
            <ProgramBadges programs={place.programs} small winners={winnerPrograms(place)} />
          </View>
          <View style={styles.meta}>
            {distance ? <Text style={[styles.metaStrong, { color: t.text }]}>{distance}</Text> : null}
            {subParts.map((x) => <Text key={x} style={[styles.metaText, { color: t.sub }]} numberOfLines={1}>{x}</Text>)}
          </View>
        </View>
        <View style={[styles.art, { backgroundColor: first?.color ?? t.soft }]}>
          {first && programIcon(first.id) ? <ProgramIcon programId={first.id} size={30} color={t.onAccent} strokeWidth={2} small={false} />
            : <Text style={[styles.artText, { color: t.onAccent }]}>{[...(first?.shortName ?? '')][0] ?? ''}</Text>}
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable onPress={press} style={[styles.row, { borderColor: t.line }]} accessibilityRole="link">
      <View style={{ flex: 1, gap: 4 }}>
        {/* 지도 시트와 같은 모양: 가게 이름 오른쪽에 작은 프로그램 뱃지, 1등은 그 프로그램 뱃지 꼭지 */}
        <View style={styles.nameRow}>
          <Text style={[styles.name, { color: t.text }]} numberOfLines={1}>{place.name}</Text>
          <ProgramBadges programs={place.programs} small winners={winnerPrograms(place)} />
        </View>
        <Text style={[styles.sub, { color: t.sub }]} numberOfLines={1}>{subParts.join(', ')}</Text>
      </View>
      {distance ? <Text style={[styles.dist, { color: t.text }]}>{distance}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, minHeight: 72 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 4 },
  name: { flexShrink: 1, fontSize: 16, fontWeight: '800', letterSpacing: tight.body },
  sub: { fontSize: font.small },
  dist: { fontSize: font.small, fontWeight: '800' },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingRight: 14, borderRadius: radius.card, borderWidth: 1.5, marginBottom: 12 },
  cardName: { flexShrink: 1, fontSize: font.h2 + 1, fontWeight: '900', letterSpacing: tight.h2 },
  meta: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  metaStrong: { fontSize: font.small, fontWeight: '800' },
  metaText: { flexShrink: 1, fontSize: font.small, fontWeight: '600' },
  art: { width: 76, height: 58, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  artText: { fontSize: 22, fontWeight: '900' },
});
