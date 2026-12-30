import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { BackHandler, FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Place } from '../../src/api/places';
import { EmptyBowl } from '../../src/components/EmptyBowl';
import { TAB_BAR_HEIGHT } from '../../src/components/FloatingTabBar';
import { Icon } from '../../src/components/Icon';
import { PlaceRow } from '../../src/components/PlaceRow';
import { ProgramIcon } from '../../src/components/ProgramIcon';
import { ScreenSkeleton } from '../../src/components/Skeleton';
import { ScreenTitle } from '../../src/components/ScreenTitle';
import { episodesOf, episodeRows, episodeTitle, programSummaries, type EpisodeRow, type ProgramSummary } from '../../src/lib/episodes';
import { distanceMeters, formatDistance } from '../../src/lib/geo';
import { videoUrl } from '../../src/lib/links';
import { programIcon } from '../../src/lib/programIcons';
import { coverColor } from '../../src/lib/programColors';
import { useLocationStore } from '../../src/store/location';
import { usePlacesStore } from '../../src/store/places';
import { cardShadow, display, font, GUTTER, radius, tight, useTheme } from '../../src/theme';

// 좁은 화면에서 '회차 / 103개' 로 갈라지지 않게 줄바꿈 없는 띄어쓰기를 쓴다
const countText = (c: ProgramSummary) =>
  [`가게\u00a0${c.placeCount.toLocaleString()}곳`, c.episodeCount ? `회차\u00a0${c.episodeCount.toLocaleString()}개` : null].filter(Boolean).join(', ');

/**
 * 프로그램 탭: 처음엔 프로그램 표지만 → 표지를 누르면 그 프로그램의 회차 목록만 → 회차를 누르면 그 회차 가게.
 * 목록에서 뒤로(위 버튼·안드로이드 뒤로 가기) 가면 표지로 돌아온다.
 */
export default function ProgramsScreen() {
  const t = useTheme();
  const { places, programs, status, load } = usePlacesStore();
  const me = useLocationStore((s) => s.me);
  const cards = useMemo(() => programSummaries(programs, places), [programs, places]);
  const byId = useMemo(() => new Map(places.map((p) => [p.id, p])), [places]);
  const [programId, setProgramId] = useState<string | null>(null);
  const program = cards.find((c) => c.id === programId) ?? null;
  const episodes = useMemo(() => (programId ? episodesOf(places, programId) : []), [places, programId]);
  const [openEp, setOpenEp] = useState<number | null>(null);
  // 회차 줄과 펼친 가게 줄을 한 목록으로 — 한 묶음에 가게가 수백 곳이어도 보이는 줄만 그린다
  const rows = useMemo(() => episodeRows(episodes, openEp), [episodes, openEp]);

  // 묶음이 하나뿐이면(회차를 모르는 프로그램) 바로 펼쳐서 보여 준다
  const choose = (id: string) => {
    const eps = episodesOf(places, id);
    setOpenEp(eps.length === 1 ? eps[0].episodeNo : null);
    setProgramId(id);
  };
  const back = useCallback(() => {
    setProgramId(null);
    setOpenEp(null);
  }, []);
  // 이 탭을 보고 있을 때만 뒤로 가기를 받는다
  useFocusEffect(useCallback(() => {
    if (!programId) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      back();
      return true;
    });
    return () => sub.remove();
  }, [programId, back]));

  if ((status === 'idle' || status === 'loading') && !places.length) return <ScreenSkeleton variant="programs" />;

  if (!program) {
    return (
      <View style={[styles.root, { backgroundColor: t.bg }]}>
        <FlatList
          // 표지(2열)와 회차 목록(1열)은 다른 목록 — key 가 같으면 RN 이 같은 FlatList 로 보고 열 수를 바꾸다 오류가 난다
          key="cards"
          data={places.length ? cards : []}
          keyExtractor={(c) => c.id}
          numColumns={2}
          columnWrapperStyle={styles.cardRow}
          contentContainerStyle={[styles.content, { gap: 14 }]}
          ListHeaderComponent={<ScreenTitle sub="보고 싶은 방송을 골라 주세요">어떤 방송 맛집?</ScreenTitle>}
          renderItem={({ item: c }) => (
            <Pressable onPress={() => choose(c.id)} accessibilityRole="button" accessibilityLabel={`${c.name}, ${countText(c)}`}
              style={[styles.card, cardShadow(t), { backgroundColor: coverColor(c.color) }]}>
              <Plate program={c} />
              <View style={{ gap: 3 }}>
                <Text style={[styles.cardName, { color: t.onCover }]} numberOfLines={2}>{c.name}</Text>
                <Text style={[styles.count, { color: t.onCover }]}>{countText(c)}</Text>
              </View>
            </Pressable>
          )}
          ListEmptyComponent={status === 'error'
            ? <EmptyBowl title="방송 목록을 불러오지 못했어요" sub="인터넷 연결을 확인하고 다시 시도해 주세요" action={{ label: '다시 시도', onPress: load }} />
            : <EmptyBowl title="아직 등록된 프로그램이 없어요" />}
        />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <FlatList
        key={`episodes-${program.id}`}
        data={rows}
        keyExtractor={(r) => r.key}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={[styles.cover, cardShadow(t), { backgroundColor: coverColor(program.color) }]}>
            <View style={styles.coverTop}>
              <Pressable onPress={back} style={[styles.back, { backgroundColor: t.card }]} hitSlop={6} accessibilityRole="button" accessibilityLabel="프로그램 목록으로">
                <Icon name="back" size={24} />
              </Pressable>
              <Plate program={program} />
            </View>
            <Text accessibilityRole="header" style={[styles.coverName, { color: t.onCover }]} numberOfLines={2}>{program.name}</Text>
            <Text style={[styles.count, { color: t.onCover }]}>{countText(program)}</Text>
          </View>
        }
        renderItem={({ item }) => <Row row={item} place={item.kind === 'place' ? byId.get(item.placeId) : undefined} me={me} onToggle={(no) => setOpenEp((v) => (v === no ? null : no))} />}
        ListEmptyComponent={<EmptyBowl title="아직 등록된 회차가 없어요" />}
      />
    </View>
  );
}

/** 크림색 접시 위 프로그램 아이콘. 아이콘이 없는 새 프로그램은 첫 글자 */
function Plate({ program }: { program: ProgramSummary }) {
  const t = useTheme();
  return (
    <View style={[styles.plate, { backgroundColor: t.plate }]}>
      {programIcon(program.id) ? <ProgramIcon programId={program.id} size={36} /> : <Text style={[styles.initial, { color: t.onBrand }]}>{[...program.shortName][0]}</Text>}
    </View>
  );
}

function Row({ row, place, me, onToggle }: { row: EpisodeRow; place?: Place; me: { lat: number; lng: number } | null; onToggle: (episodeNo: number) => void }) {
  const t = useTheme();
  if (row.kind === 'place') {
    if (!place) return null;
    return (
      <View style={[styles.placeRow, row.last && [styles.lastRow, cardShadow(t)], { backgroundColor: t.card }]}>
        <PlaceRow place={place} distance={me ? formatDistance(distanceMeters(me, place)) : null} />
      </View>
    );
  }
  const { episode: e, open } = row;
  const { no, title } = episodeTitle(e);
  return (
    <View style={[styles.ep, open ? styles.epOpen : cardShadow(t, 4), { backgroundColor: t.card }]}>
      <Pressable onPress={() => onToggle(e.episodeNo)} style={styles.epHead} accessibilityRole="button" aria-expanded={open}>
        {no ? <Text style={[styles.epNo, { color: t.onPill, backgroundColor: t.pill }]}>{no}</Text> : null}
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.epTitle, { color: t.text }]} numberOfLines={2}>{title}</Text>
          <Text style={[styles.sub, { color: t.sub }]} numberOfLines={1}>{[e.winner ? `1등 ${e.winner}` : null, `가게 ${e.placeIds.length}곳`].filter(Boolean).join(', ')}</Text>
        </View>
        <View style={open ? styles.arrowOpen : styles.arrow}><Icon name="next" size={18} color={t.sub} /></View>
      </Pressable>
      {e.videoId ? (
        <Pressable onPress={() => Linking.openURL(videoUrl(e.videoId!)).catch(() => {})} style={styles.video} accessibilityRole="link" accessibilityLabel={`${no ?? title} 영상 보기`}>
          <Icon name="play" size={24} color={t.iconAccent} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: GUTTER, paddingTop: 20, paddingBottom: 24 + TAB_BAR_HEIGHT },
  cardRow: { gap: 12 },
  card: { flex: 1, maxWidth: '48.5%', minHeight: 156, borderRadius: radius.card, padding: 14, gap: 14, justifyContent: 'space-between' },
  plate: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
  initial: { ...display, fontSize: 26 },
  cardName: { ...display, fontSize: 20, lineHeight: 25 },
  count: { fontSize: 12, fontWeight: '600' },
  cover: { borderRadius: radius.card, padding: 14, gap: 5, marginBottom: 18 },
  coverTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  coverName: { ...display, fontSize: 27, lineHeight: 33 },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  ep: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.tile, marginBottom: 12 },
  epOpen: { marginBottom: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  epHead: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 66, paddingHorizontal: 14, paddingVertical: 10 },
  epNo: { minWidth: 52, textAlign: 'center', fontSize: font.small, fontWeight: '800', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 5, overflow: 'hidden' },
  epTitle: { fontSize: font.body, fontWeight: '800', letterSpacing: tight.body },
  sub: { fontSize: font.small },
  arrow: { transform: [{ rotate: '90deg' }] },
  arrowOpen: { transform: [{ rotate: '-90deg' }] },
  video: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: 4 },
  placeRow: { paddingHorizontal: 14 },
  lastRow: { borderBottomLeftRadius: radius.tile, borderBottomRightRadius: radius.tile, paddingBottom: 8, marginBottom: 14 },
});
