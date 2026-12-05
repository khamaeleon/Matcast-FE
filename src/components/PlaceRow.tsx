import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Place } from '../api/places';
import { font, useTheme } from '../theme';
import { ProgramBadges } from './ProgramBadges';
import { WinBadge } from './WinBadge';

/** 목록·지도 시트·MY 에서 쓰는 가게 한 줄. 누르면 가게 상세. */
export function PlaceRow({ place, distance }: { place: Place; distance: string | null }) {
  const t = useTheme();
  const a = place.appearances[0];
  const won = place.appearances.some((x) => x.rank === 1);
  const sub = a ? [`EP.${a.episodeNo} ${a.region}`, a.menu].filter(Boolean).join(' · ') : (place.address ?? '');
  return (
    <Link href={{ pathname: '/place/[id]', params: { id: String(place.id) } }} asChild>
      <Pressable style={[styles.row, { borderColor: t.line }]} accessibilityRole="link">
        <View style={{ flex: 1, gap: 4 }}>
          <View style={styles.badges}>
            <ProgramBadges programs={place.programs} />
            {won ? <WinBadge /> : null}
          </View>
          <Text style={[styles.name, { color: t.text }]} numberOfLines={1}>{place.name}</Text>
          <Text style={[styles.sub, { color: t.sub }]} numberOfLines={1}>{sub}</Text>
        </View>
        {distance ? <Text style={[styles.dist, { color: t.text }]}>{distance}</Text> : null}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, minHeight: 72 },
  badges: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  name: { fontSize: 16, fontWeight: '700' },
  sub: { fontSize: font.small },
  dist: { fontSize: font.small, fontWeight: '700' },
});
