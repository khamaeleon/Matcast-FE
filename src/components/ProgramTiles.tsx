import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { ProgramInfo } from '../lib/programs';
import { font, radius, tight, useTheme } from '../theme';
import { ProgramIcon } from './ProgramIcon';

type Props = {
  programs: { id: string; name: string }[];
  info: Map<string, ProgramInfo>;
  total: number;
  selected: string | null;
  onSelect: (id: string | null) => void;
};

/** 지도 검색 카드 아래의 프로그램 타일(아이콘 + 짧은 이름 + 가게 수). 고른 타일은 메인색 바탕 */
export function ProgramTiles({ programs, info, total, selected, onSelect }: Props) {
  const t = useTheme();
  const tile = (key: string, on: boolean, label: string, count: number, art: React.ReactNode, onPress: () => void) => (
    <Pressable key={key} onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }}
      accessibilityLabel={`${label} ${count}곳`} style={[styles.tile, on && { backgroundColor: t.brandSoft, borderColor: t.brandLine }]}>
      {art}
      <Text style={[styles.name, { color: t.text }]} numberOfLines={1}>{label}</Text>
      <Text style={[styles.count, { color: t.sub }]}>{count.toLocaleString()}곳</Text>
    </Pressable>
  );
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {tile('all', selected === null, '전체', total,
        <View style={[styles.art, { backgroundColor: t.text }]}><Ionicons name="apps" size={20} color={t.bg} /></View>,
        () => onSelect(null))}
      {programs.map((pr) => {
        const i = info.get(pr.id);
        const on = selected === pr.id;
        return tile(pr.id, on, i?.shortName ?? pr.name, i?.count ?? 0,
          <View style={[styles.art, { backgroundColor: i?.color ?? t.soft }]}>
            <ProgramIcon programId={pr.id} size={22} color={t.onAccent} strokeWidth={2.2} />
          </View>,
          () => onSelect(on ? null : pr.id));
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 10, paddingVertical: 10, gap: 4 },
  tile: { width: 70, alignItems: 'center', gap: 4, paddingVertical: 8, borderRadius: radius.button, borderWidth: 1.5, borderColor: 'transparent' },
  art: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: font.small, fontWeight: '800', letterSpacing: tight.body },
  count: { fontSize: font.tiny, fontWeight: '500' },
});
