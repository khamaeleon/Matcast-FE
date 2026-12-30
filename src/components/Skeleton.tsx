import { StyleSheet, Text, View, type DimensionValue } from 'react-native';

import { cardShadow, display, floating, GUTTER, radius, useTheme } from '../theme';
import { FoodArt } from './FoodImage';
import { Steam } from './Steam';

/** 로딩 중에는 실제 화면의 자리와 크기를 보여 준다. 앱을 처음 열 때(지도)만 김 나는 그릇. */
function Block({ width = '100%', height = 16, round = 8 }: { width?: DimensionValue; height?: DimensionValue; round?: number }) {
  const t = useTheme();
  return <View style={{ width, height, borderRadius: round, backgroundColor: t.soft }} />;
}
function Loading({ children, label = '화면을 불러오는 중' }: { children: React.ReactNode; label?: string }) {
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityState={{ busy: true }}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{children}</View>
    </View>
  );
}

/** 가게 카드 자리(왼쪽 네모 + 글 세 줄) — 목록과 지도 아래 카드가 같은 모양 */
function CardShape({ tile }: { tile: number }) {
  return (
    <>
      <Block width={tile} height={tile} round={radius.tile} />
      <View style={styles.lines}><Block width="46%" height={18} /><Block width="72%" height={22} /><Block width="88%" height={13} /></View>
    </>
  );
}

export function PhotoSkeleton() {
  return <Loading label="가게 사진과 영업시간을 불러오는 중"><View style={styles.row}><Block width={220} height={160} round={radius.tile} /><Block width={130} height={160} round={radius.tile} /></View></Loading>;
}

/** 지도 아래 카드 자리 — 지도는 떴는데 가게를 아직 받는 동안 */
export function CarouselSkeleton() {
  const t = useTheme();
  return (
    <Loading label="맛집을 불러오는 중">
      <View style={[styles.card, styles.carousel, floating(t), { backgroundColor: t.card }]}><CardShape tile={100} /></View>
    </Loading>
  );
}

/** 앱을 처음 열 때: 김 나는 국밥 한 그릇 */
export function MapSkeleton() {
  const t = useTheme();
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.first, { backgroundColor: t.bg }]}>
      <Loading label="지도를 불러오는 중">
        <View style={styles.bowl}><FoodArt kind="soup_rice" /><Steam active color={t.iconMutedAccent} /></View>
        <Text style={[styles.firstText, { color: t.text }]}>맛집 지도를 차리는 중</Text>
      </Loading>
    </View>
  );
}

export function ScreenSkeleton({ variant }: { variant: 'list' | 'programs' | 'my' | 'detail' }) {
  const t = useTheme();
  const card = [styles.card, cardShadow(t), { backgroundColor: t.card }];
  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <Loading>
        {variant === 'detail' ? <Block height={272} round={0} /> : null}
        <View style={styles.content}>
          <Block width="58%" height={34} /><Block width="76%" height={15} />
          {variant === 'list' ? (
            <>
              <View style={[styles.search, cardShadow(t), { backgroundColor: t.card }]} />
              <View style={[...card, styles.big]}><Block height={172} round={radius.tile} /><Block width="40%" height={18} /><Block width="60%" height={24} /></View>
              {[0, 1, 2].map((i) => <View key={i} style={card}><CardShape tile={92} /></View>)}
            </>
          ) : null}
          {variant === 'programs' ? (
            <View style={styles.grid}>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <View key={i} style={[styles.program, cardShadow(t), { backgroundColor: t.card }]}><Block width={58} height={58} round={29} /><View style={{ gap: 8 }}><Block width="70%" height={20} /><Block width="90%" height={12} /></View></View>)}
            </View>
          ) : null}
          {variant === 'my' ? (
            <>
              <View style={styles.row}>{[0, 1].map((i) => <View key={i} style={[styles.tile, cardShadow(t), { backgroundColor: t.card }]}><Block height={92} round={radius.button} /><Block width="70%" height={18} /><Block width="35%" height={12} /></View>)}</View>
              <View style={card}><CardShape tile={56} /></View>
            </>
          ) : null}
          {variant === 'detail' ? (
            <>
              <View style={styles.row}>{[0, 1, 2, 3].map((i) => <View key={i} style={[styles.action, cardShadow(t, 4), { backgroundColor: t.card }]} />)}</View>
              <Block height={52} round={26} />
              <View style={[...card, styles.big]}>{[0, 1, 2].map((i) => <Block key={i} width={i === 1 ? '80%' : '55%'} />)}</View>
            </>
          ) : null}
        </View>
      </Loading>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  content: { paddingHorizontal: GUTTER, paddingTop: 22, gap: 14 },
  row: { flexDirection: 'row', gap: 10, paddingBottom: 6 },
  lines: { flex: 1, gap: 10 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 10, borderRadius: radius.card },
  big: { flexDirection: 'column', alignItems: 'flex-start', gap: 12 },
  carousel: { height: 120, marginHorizontal: GUTTER, marginBottom: 18 },
  search: { height: 52, borderRadius: radius.tile },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'space-between' },
  program: { width: '48%', height: 156, borderRadius: radius.card, padding: 14, justifyContent: 'space-between' },
  tile: { flex: 1, borderRadius: radius.card, padding: 10, gap: 9 },
  action: { flex: 1, height: 64, borderRadius: radius.tile },
  first: { alignItems: 'center', justifyContent: 'center' },
  bowl: { width: 170, height: 170, alignSelf: 'center' },
  firstText: { ...display, fontSize: 21, textAlign: 'center', marginTop: 4 },
});
