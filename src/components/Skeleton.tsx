import { StyleSheet, View, type DimensionValue } from 'react-native';

import { radius, useTheme } from '../theme';

/** 로딩 중에는 장식 대신 실제 화면의 자리와 크기를 보여 준다. */
function Block({ width = '100%', height = 16, round = 6 }: { width?: DimensionValue; height?: number; round?: number }) {
  const t = useTheme();
  return <View style={{ width, height, borderRadius: round, backgroundColor: t.line }} />;
}
function Loading({ children, label = '화면을 불러오는 중' }: { children: React.ReactNode; label?: string }) {
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityState={{ busy: true }}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{children}</View>
    </View>
  );
}
export function PhotoSkeleton() {
  return <Loading label="가게 사진과 영업시간을 불러오는 중"><View style={styles.row}><Block width={240} height={170} round={radius.button} /><Block width={100} height={170} round={radius.button} /></View></Loading>;
}
export function FilterSkeleton() {
  return <Loading label="프로그램을 불러오는 중"><View style={[styles.row, { padding: 18 }]}>{[0, 1, 2, 3].map((i) => <View key={i} style={styles.tile}><Block width={44} height={44} round={14} /><Block width={50} height={12} /></View>)}</View></Loading>;
}
export function MapSkeleton() {
  const t = useTheme();
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: t.soft }]}><Loading label="지도를 불러오는 중"><View style={{ padding: 24, paddingTop: 220, gap: 40 }}><Block height={32} /><View style={styles.row}><Block width="28%" height={150} /><Block width="40%" height={150} /></View><Block width="70%" height={24} /></View></Loading></View>;
}
export function ScreenSkeleton({ variant }: { variant: 'list' | 'programs' | 'my' | 'detail' }) {
  const t = useTheme();
  const rows = variant === 'detail' ? 3 : 4;
  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <Loading>
        <View style={styles.content}>
          <Block width="58%" height={34} /><Block width="82%" height={15} />
          {variant === 'list' ? <><Block height={56} round={radius.button} /><View style={styles.row}><Block width={94} height={38} round={19} /><Block width={110} height={38} round={19} /></View></> : null}
          {variant === 'my' ? <View style={styles.row}>{[0, 1].map((i) => <View key={i} style={[styles.summary, { backgroundColor: t.soft }]}><Block width={24} height={24} /><Block width="80%" /><Block width="35%" height={12} /></View>)}</View> : null}
          {variant === 'programs' ? <View style={styles.grid}>{[0, 1, 2, 3, 4, 5].map((i) => <View key={i} style={[styles.program, { borderColor: t.line }]}><Block width={56} height={56} round={18} /><Block width="70%" height={18} /><Block width="90%" height={12} /></View>)}</View> : <>
            {variant === 'detail' ? <PhotoSkeleton /> : null}
            {Array.from({ length: rows }, (_, i) => <View key={i} style={[styles.item, { borderColor: t.line }]}><View style={{ flex: 1, gap: 10 }}><Block width="72%" height={20} /><Block width="90%" height={13} /></View>{variant === 'list' ? <Block width={76} height={58} round={16} /> : <Block width={40} height={14} />}</View>)}
          </>}
        </View>
      </Loading>
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  content: { paddingHorizontal: 20, paddingTop: 20, gap: 14 },
  row: { flexDirection: 'row', gap: 10, overflow: 'hidden' },
  tile: { gap: 6, alignItems: 'center', width: 60 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  program: { width: '48%', borderWidth: 1.5, borderRadius: radius.card, padding: 16, gap: 12 },
  summary: { flex: 1, borderRadius: radius.card, padding: 16, gap: 10 },
  item: { flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 86, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth },
});
