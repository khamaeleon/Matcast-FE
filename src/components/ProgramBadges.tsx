import { StyleSheet, Text, View } from 'react-native';

import type { ProgramBadge } from '../api/places';
import { readableOn } from '../lib/color';
import { useTheme } from '../theme';

type Props = {
  programs: ProgramBadge[];
  small?: boolean;
  /** 1등(rank=1)으로 나온 프로그램 id — 그 프로그램 뱃지 오른쪽 위에 아주 작은 '1등'을 붙인다 */
  winners?: string[];
};

/** 가게가 나온 프로그램들을 이름 배지로 — 흰 바탕 + 프로그램 색 테두리·글자(ProgramNameTag 와 같은 모양) */
export function ProgramBadges({ programs, small, winners }: Props) {
  const t = useTheme();
  return (
    <View style={[styles.row, small && styles.rowSmall]}>
      {programs.map((p) => {
        const won = winners?.includes(p.id);
        return (
          <View key={p.id} style={[styles.badge, small && styles.badgeSmall, won && styles.badgeWon, { backgroundColor: t.badge, borderColor: p.color }]}>
            <Text style={[styles.text, small && styles.textSmall, { color: readableOn(p.color, t.badge) }]}>{p.shortName}</Text>
            {won ? (
              <Text accessibilityLabel="1등" style={[styles.win, { backgroundColor: t.win, color: t.onWin, borderColor: t.card }]}>1등</Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  badge: { borderRadius: 8, borderWidth: 1.5, paddingHorizontal: 8, paddingVertical: 2 },
  text: { fontSize: 12, fontWeight: '900' },
  rowSmall: { flexWrap: 'nowrap', gap: 4 },
  badgeSmall: { borderRadius: 6, borderWidth: 1.2, paddingHorizontal: 5, paddingVertical: 0 },
  textSmall: { fontSize: 10 },
  // 오른쪽 위 꼭지 뱃지가 옆 뱃지·위 줄과 겹치지 않게 자리를 둔다
  badgeWon: { marginRight: 8, marginTop: 4 },
  win: {
    position: 'absolute', top: -7, right: -10, fontSize: 8, fontWeight: '800', lineHeight: 10,
    paddingHorizontal: 3, paddingVertical: 1, borderRadius: 6, borderWidth: 1, overflow: 'hidden',
  },
});
