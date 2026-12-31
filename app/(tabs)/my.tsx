import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import type { Place } from '../../src/api/places';
import { EMPTY_BOWL } from '../../src/art/food';
import { Account } from '../../src/components/Account';
import { AccountBadge } from '../../src/components/AccountBadge';
import { Chip } from '../../src/components/Chip';
import { EmptyBowl } from '../../src/components/EmptyBowl';
import { TAB_BAR_HEIGHT } from '../../src/components/FloatingTabBar';
import { FoodImage } from '../../src/components/FoodImage';
import { Icon, type IconName } from '../../src/components/Icon';
import { PlaceRow } from '../../src/components/PlaceRow';
import { ScreenSkeleton } from '../../src/components/Skeleton';
import { ScreenTitle } from '../../src/components/ScreenTitle';
import { distanceMeters, formatDistance } from '../../src/lib/geo';
import { useLocationStore } from '../../src/store/location';
import { usePlacesStore } from '../../src/store/places';
import { useSavedStore } from '../../src/store/saved';
import { useSessionStore } from '../../src/store/session';
import { useSoundStore } from '../../src/store/sound';
import { THEME_MODES, useThemeStore, type ThemeMode } from '../../src/store/theme';
import { cardShadow, display, font, GUTTER, radius, tight, useTheme } from '../../src/theme';

const PERMISSION_TEXT = { unknown: '확인 중', granted: '허용됨', denied: '허용 안 됨, 눌러서 다시 요청', blocked: '꺼짐, 눌러서 설정 열기' } as const;

/** MY 탭: 가고 싶은 곳 / 가봤어요(기기에만 저장), 설정 */
export default function MyScreen() {
  const t = useTheme();
  const { places, status, load } = usePlacesStore();
  const { me, permission, locate } = useLocationStore();
  const { saved, visited, hydrated } = useSavedStore();
  const { mode, setMode } = useThemeStore();
  const { on: sound, setOn: setSound } = useSoundStore();
  const loggedIn = useSessionStore((s) => !!s.token);
  const [tab, setTab] = useState<'saved' | 'visited'>('saved');
  const ids = tab === 'saved' ? saved : visited;
  const list = useMemo(() => places.filter((p) => ids.includes(p.id)), [ids, places]);
  // 타일 그림은 가장 최근에 담은 가게
  const latest = (of: number[]) => places.find((p) => p.id === of[of.length - 1]);

  const onPermission = () => (permission === 'blocked' ? Linking.openSettings() : locate());

  if (!hydrated || ((status === 'idle' || status === 'loading') && !places.length)) return <ScreenSkeleton variant="my" />;

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={styles.content}>
      <View style={styles.head}>
        <ScreenTitle sub="저장한 가게와 다녀온 가게">내 맛집</ScreenTitle>
        <AccountBadge />
      </View>

      <View style={styles.tiles}>
        <Tile title="가고 싶은 곳" icon={tab === 'saved' ? 'save' : 'save_off'} count={saved.length} place={latest(saved)} on={tab === 'saved'} onPress={() => setTab('saved')} />
        <Tile title="가봤어요" icon={tab === 'visited' ? 'visited' : 'visited_off'} count={visited.length} place={latest(visited)} on={tab === 'visited'} onPress={() => setTab('visited')} />
      </View>

      <Card>
        {list.length ? list.map((p) => <PlaceRow key={p.id} place={p} distance={me ? formatDistance(distanceMeters(me, p)) : null} />)
          : ids.length && status === 'error' ? (
            <EmptyBowl title="가게 정보를 불러오지 못했어요" sub="저장한 기록은 그대로 있어요" action={{ label: '다시 시도', onPress: load }} />
          ) : tab === 'saved' ? (
            <EmptyBowl title="아직 저장한 가게가 없어요" sub={'마음에 드는 가게에서 책갈피를 누르면\n여기에 모여요'} action={{ label: '맛집 둘러보기', onPress: () => router.navigate('/list') }} />
          ) : (
            <EmptyBowl title="아직 다녀온 가게가 없어요" sub={'가게 상세에서 ‘가봤어요’ 도장을 찍으면\n여기에 모여요'} action={{ label: '맛집 둘러보기', onPress: () => router.navigate('/list') }} />
          )}
      </Card>

      {loggedIn ? (
        <>
          <Text accessibilityRole="header" style={[styles.section, { color: t.text }]}>후기와 포인트</Text>
          <Card><Account /></Card>
        </>
      ) : null}

      <Text accessibilityRole="header" style={[styles.section, { color: t.text }]}>설정</Text>
      <Card>
        <Row label="테마">
          <View style={styles.modes} accessibilityRole="radiogroup">
            {(Object.keys(THEME_MODES) as ThemeMode[]).map((m) => (
              <Chip key={m} label={THEME_MODES[m]} on={mode === m} onPress={() => setMode(m)} />
            ))}
          </View>
        </Row>
        {/* 웹은 브라우저가 자동 재생을 막아 소리가 없다 */}
        {Platform.OS === 'web' ? null : <Row label="시작 소리" line>
          <View style={styles.modes} accessibilityRole="radiogroup" accessibilityLabel="시작 소리">
            <Chip label="켬" on={sound} onPress={() => setSound(true)} />
            <Chip label="끔" on={!sound} onPress={() => setSound(false)} />
          </View>
        </Row>}
        <Pressable onPress={onPermission} accessibilityRole="button"><Row label="위치 권한" value={PERMISSION_TEXT[permission]} line /></Pressable>
        <Row label="앱 버전" value={Constants.expoConfig?.version ?? '-'} line />
      </Card>
    </ScrollView>
  );
}

/** 저장·가봤어요 고르는 타일 — 가장 최근 가게의 사진/그림, 없으면 빈 그릇 */
function Tile({ title, icon, count, place, on, onPress }: { title: string; icon: IconName; count: number; place?: Place; on: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${title} ${count}곳`} accessibilityState={{ selected: on }}
      style={[styles.tile, cardShadow(t), { backgroundColor: t.card, borderColor: on ? t.brand : t.card }]}>
      {place ? <FoodImage place={place} size="large" style={styles.tileArt} /> : (
        <View style={[styles.tileArt, styles.tileEmpty, { backgroundColor: t.soft }]}><SvgXml xml={EMPTY_BOWL} width={88} height={73} /></View>
      )}
      <View style={styles.tileFoot}>
        <Text style={[styles.tileTitle, { color: t.text }]} numberOfLines={2}>{title}</Text>
        <View style={styles.tileCount}>
          <Text style={[styles.tileSub, { color: t.sub }]}>{count.toLocaleString()}곳</Text>
          <Icon name={icon} size={24} color={on ? t.brand : t.icon} accent={t.card} />
        </View>
      </View>
    </Pressable>
  );
}

function Card({ children }: { children: ReactNode }) {
  const t = useTheme();
  return <View style={[styles.card, cardShadow(t), { backgroundColor: t.card }]}>{children}</View>;
}

function Row({ label, value, line, children }: { label: string; value?: string; line?: boolean; children?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={[styles.row, line && { borderTopWidth: 1, borderColor: t.line }]}>
      <Text style={[styles.rowLabel, { color: t.text }]}>{label}</Text>
      {value ? <Text style={[styles.rowValue, { color: t.sub }]}>{value}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: GUTTER, paddingTop: 20, paddingBottom: 32 + TAB_BAR_HEIGHT, gap: 16 },
  head: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  tiles: { flexDirection: 'row', gap: 12 },
  tile: { flex: 1, borderRadius: radius.card, padding: 7, borderWidth: 3 },
  tileArt: { height: 92, borderRadius: radius.button },
  tileEmpty: { alignItems: 'center', justifyContent: 'center' },
  // 이름이 한 줄을 다 쓰게(좁은 화면·큰 글자) 아이콘은 가게 수 옆에
  tileFoot: { paddingHorizontal: 6, paddingTop: 9, paddingBottom: 3 },
  tileCount: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tileTitle: { ...display, fontSize: 18 },
  tileSub: { fontSize: font.small, fontWeight: '600' },
  card: { borderRadius: radius.card, paddingHorizontal: 14, paddingVertical: 6 },
  section: { ...display, fontSize: 21, marginTop: 12, marginBottom: -4 },
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 9, flexWrap: 'wrap', alignContent: 'center' },
  rowLabel: { fontSize: font.body, fontWeight: '700', letterSpacing: tight.body },
  rowValue: { fontSize: font.small },
  modes: { flexDirection: 'row', gap: 8 },
});
