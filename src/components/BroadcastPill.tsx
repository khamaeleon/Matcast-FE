import { StyleSheet, Text, View } from 'react-native';

import type { Place } from '../api/places';
import { broadcastPill } from '../lib/carousel';
import { font, radius, tight, useTheme } from '../theme';

/** 방송 배지: 살구색 알약 하나에 '또간집 105화 1등', 다른 프로그램에도 나왔으면 옆에 +N */
export function BroadcastPill({ place }: { place: Place }) {
  const t = useTheme();
  const text = broadcastPill(place);
  if (!text) return null;
  const more = place.programs.length - 1;
  return (
    <View style={styles.row}>
      <Text style={[styles.pill, { backgroundColor: t.pill, color: t.onPill }]} numberOfLines={1}>{text}</Text>
      {more > 0 ? <Text style={[styles.more, { color: t.sub }]} accessibilityLabel={`다른 방송 ${more}개`}>+{more}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  pill: { flexShrink: 1, fontSize: font.tiny + 1, fontWeight: '800', letterSpacing: tight.body, borderRadius: radius.pill, paddingHorizontal: 9, paddingVertical: 3, overflow: 'hidden' },
  more: { fontSize: font.tiny + 1, fontWeight: '700' },
});
