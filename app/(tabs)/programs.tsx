import { useMemo, useState } from 'react';
import { FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PlaceRow } from '../../src/components/PlaceRow';
import { ScreenTitle } from '../../src/components/ScreenTitle';
import { episodesOf, programSummaries } from '../../src/lib/episodes';
import { distanceMeters, formatDistance } from '../../src/lib/geo';
import { videoUrl } from '../../src/lib/links';
import { useLocationStore } from '../../src/store/location';
import { usePlacesStore } from '../../src/store/places';
import { font, radius, useTheme } from '../../src/theme';

/** 프로그램 탭: 프로그램(카테고리) 고르기 → 회차 목록 → 회차를 누르면 그 회차 가게 */
export default function ProgramsScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { places, programs } = usePlacesStore();
  const me = useLocationStore((s) => s.me);
  const cards = useMemo(() => programSummaries(programs, places), [programs, places]);
  const [picked, setPicked] = useState<string | null>(null);
  const programId = picked ?? cards[0]?.id ?? null;
  const episodes = useMemo(() => (programId ? episodesOf(places, programId) : []), [places, programId]);
  const [openEp, setOpenEp] = useState<number | null>(null);

  return (
    <View style={[styles.root, { backgroundColor: t.bg, paddingTop: insets.top + 12 }]}>
      <FlatList
        data={episodes}
        keyExtractor={(e) => String(e.episodeNo)}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={{ gap: 14, paddingBottom: 6 }}>
            <ScreenTitle>프로그램</ScreenTitle>
            <View style={styles.cards}>
              {cards.map((c) => (
                <Pressable
                  key={c.id}
                  onPress={() => { setPicked(c.id); setOpenEp(null); }}
                  accessibilityRole="button"
                  accessibilityState={{ selected: c.id === programId }}
                  style={[styles.card, { borderColor: c.id === programId ? t.text : t.line, backgroundColor: t.card }]}
                >
                  <View style={[styles.swatch, { backgroundColor: c.color }]} />
                  <Text style={[styles.cardName, { color: t.text }]}>{c.name}</Text>
                  <Text style={[styles.cardSub, { color: t.sub }]}>가게 {c.placeCount}곳</Text>
                </Pressable>
              ))}
            </View>
            <Text style={[styles.h2, { color: t.text }]}>회차</Text>
          </View>
        }
        renderItem={({ item: e }) => {
          const open = openEp === e.episodeNo;
          const epPlaces = places.filter((p) => e.placeIds.includes(p.id));
          return (
            <View style={[styles.ep, { borderColor: t.line }]}>
              <Pressable onPress={() => setOpenEp(open ? null : e.episodeNo)} style={styles.epHead} accessibilityRole="button" accessibilityState={{ expanded: open }}>
                <Text style={[styles.epNo, { color: t.accent }]}>EP.{e.episodeNo}</Text>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[styles.epRegion, { color: t.text }]}>{e.region}</Text>
                  <Text style={[styles.cardSub, { color: t.sub }]}>{e.winner ? `1등 ${e.winner} · ` : ''}가게 {e.placeIds.length}곳</Text>
                </View>
                <Pressable onPress={() => Linking.openURL(videoUrl(e.videoId))} hitSlop={8} accessibilityLabel={`EP.${e.episodeNo} 영상 보기`}>
                  <Text style={[styles.video, { color: t.sub }]}>영상</Text>
                </Pressable>
              </Pressable>
              {open ? epPlaces.map((p) => <PlaceRow key={p.id} place={p} distance={me ? formatDistance(distanceMeters(me, p)) : null} />) : null}
            </View>
          );
        }}
        ListEmptyComponent={<Text style={[styles.cardSub, { color: t.sub, paddingVertical: 30 }]}>아직 등록된 회차가 없어요</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 24 },
  cards: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: { width: '48%', borderWidth: 2, borderRadius: radius.card, padding: 14, gap: 6 },
  swatch: { width: 28, height: 28, borderRadius: 8 },
  cardName: { fontSize: font.body, fontWeight: '700' },
  cardSub: { fontSize: 12 },
  h2: { fontSize: font.h2, fontWeight: '700', marginTop: 6 },
  ep: { borderBottomWidth: StyleSheet.hairlineWidth },
  epHead: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 },
  epNo: { width: 62, fontSize: 14, fontWeight: '900' },
  epRegion: { fontSize: font.body, fontWeight: '700' },
  video: { fontSize: font.small, fontWeight: '600' },
});
