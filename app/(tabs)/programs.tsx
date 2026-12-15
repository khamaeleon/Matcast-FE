import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { BackHandler, FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { PlaceRow } from '../../src/components/PlaceRow';
import { ProgramNameTag } from '../../src/components/ProgramName';
import { ScreenSkeleton } from '../../src/components/Skeleton';
import { ScreenTitle } from '../../src/components/ScreenTitle';
import { episodesOf, programSummaries } from '../../src/lib/episodes';
import { distanceMeters, formatDistance } from '../../src/lib/geo';
import { episodeNo, videoUrl } from '../../src/lib/links';
import { useLocationStore } from '../../src/store/location';
import { usePlacesStore } from '../../src/store/places';
import { font, radius, tight, useTheme } from '../../src/theme';
import { TAB_BAR_HEIGHT } from '../../src/components/FloatingTabBar';

/**
 * 프로그램 탭: 처음엔 프로그램(카테고리) 카드만 → 카드를 누르면 그 프로그램의 회차 목록만 → 회차를 누르면 그 회차 가게.
 * 목록에서 뒤로(위 버튼·안드로이드 뒤로 가기) 가면 카드로 돌아온다.
 */
export default function ProgramsScreen() {
  const t = useTheme();
  const { places, programs, status } = usePlacesStore();
  const me = useLocationStore((s) => s.me);
  const cards = useMemo(() => programSummaries(programs, places), [programs, places]);
  const [programId, setProgramId] = useState<string | null>(null);
  const program = cards.find((c) => c.id === programId) ?? null;
  const episodes = useMemo(() => (programId ? episodesOf(places, programId) : []), [places, programId]);
  const [openEp, setOpenEp] = useState<number | null>(null);

  const back = () => {
    setProgramId(null);
    setOpenEp(null);
  };
  useEffect(() => {
    if (!programId) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => sub.remove();
  }, [programId]);

  if ((status === 'idle' || status === 'loading') && !places.length && !programs.length) return <ScreenSkeleton variant="programs" />;

  if (!program) {
    return (
      <View style={[styles.root, { backgroundColor: t.bg, paddingTop: 12 }]}>
        <FlatList
          // 카드(2열)와 회차 목록(1열)은 다른 목록 — key 가 같으면 RN 이 같은 FlatList 로 보고 열 수를 바꾸다 오류가 난다
          key="cards"
          data={cards}
          keyExtractor={(c) => c.id}
          numColumns={2}
          columnWrapperStyle={styles.cardRow}
          contentContainerStyle={[styles.content, { gap: 12 }]}
          ListHeaderComponent={<View style={{ paddingBottom: 2 }}><ScreenTitle sub="보고 싶은 방송을 골라 주세요">어떤 방송 맛집?</ScreenTitle></View>}
          renderItem={({ item: c }) => (
            <Pressable onPress={() => setProgramId(c.id)} accessibilityRole="button" accessibilityLabel={`${c.name}, 가게 ${c.placeCount}곳`}
              style={[styles.card, { borderColor: t.line, backgroundColor: t.card }]}>
              <View style={styles.cardIcon}><ProgramNameTag name={c.shortName} color={c.color} /></View>
              <Text style={[styles.cardName, { color: t.text }]} numberOfLines={2}>{c.name}</Text>
              <Text style={[styles.cardSub, { color: t.sub }]}>가게 {c.placeCount}곳 · 회차 {c.episodeCount}개</Text>
            </Pressable>
          )}
          ListEmptyComponent={<Text style={[styles.cardSub, { color: t.sub, paddingVertical: 30 }]}>아직 등록된 프로그램이 없어요</Text>}
        />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: t.bg, paddingTop: 12 }]}>
      <FlatList
        key={`episodes-${program.id}`}
        data={episodes}
        keyExtractor={(e) => String(e.episodeNo)}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={{ gap: 14, paddingBottom: 6 }}>
            <Pressable onPress={back} style={styles.back} hitSlop={8} accessibilityRole="button" accessibilityLabel="프로그램 목록으로">
              <Ionicons name="chevron-back" size={22} color={t.text} />
              <Text style={[styles.backText, { color: t.sub }]}>프로그램</Text>
            </Pressable>
            <View style={styles.programHead}>
              <ProgramNameTag name={program.shortName} color={program.color} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.title, { color: t.text }]} numberOfLines={1}>{program.name}</Text>
                <Text style={[styles.cardSub, { color: t.sub }]}>가게 {program.placeCount}곳 · 회차 {program.episodeCount}개</Text>
              </View>
            </View>
          </View>
        }
        renderItem={({ item: e }) => {
          const open = openEp === e.episodeNo;
          const epPlaces = places.filter((p) => e.placeIds.includes(p.id));
          return (
            <View style={[styles.ep, { borderColor: t.line }]}>
              <Pressable onPress={() => setOpenEp(open ? null : e.episodeNo)} style={styles.epHead} accessibilityRole="button" accessibilityState={{ expanded: open }}>
                <Text style={[styles.epNo, { color: t.accent }]}>{episodeNo(e)}</Text>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[styles.epRegion, { color: t.text }]}>{e.region}</Text>
                  <Text style={[styles.cardSub, { color: t.sub }]}>{e.winner ? `1등 ${e.winner} · ` : ''}가게 {e.placeIds.length}곳</Text>
                </View>
                {e.videoId ? (
                  <Pressable onPress={() => Linking.openURL(videoUrl(e.videoId!))} hitSlop={8} accessibilityLabel={`${episodeNo(e)} 영상 보기`}>
                    <Text style={[styles.video, { color: t.sub }]}>영상</Text>
                  </Pressable>
                ) : null}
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
  content: { paddingHorizontal: 20, paddingBottom: 24 + TAB_BAR_HEIGHT },
  cardRow: { gap: 12 },
  card: { flex: 1, maxWidth: '48.5%', borderWidth: 1.5, borderRadius: radius.card, padding: 16, gap: 8 },
  cardIcon: { alignSelf: 'flex-start', marginBottom: 2 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 2, alignSelf: 'flex-start', minHeight: 44 },
  backText: { fontSize: font.body, fontWeight: '600' },
  programHead: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  title: { fontSize: font.title, fontWeight: '900', letterSpacing: tight.title },
  cardName: { fontSize: font.h2 - 1, fontWeight: '900', letterSpacing: tight.h2 },
  cardSub: { fontSize: 12 },
  ep: { borderBottomWidth: StyleSheet.hairlineWidth },
  epHead: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 },
  epNo: { width: 62, fontSize: 14, fontWeight: '900' },
  epRegion: { fontSize: font.body, fontWeight: '700' },
  video: { fontSize: font.small, fontWeight: '600' },
});
