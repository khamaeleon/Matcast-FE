import { StyleSheet, Text, View } from 'react-native';

import { readableOn } from '../lib/color';
import { useTheme } from '../theme';

/*
 * 프로그램 이름 배지 — 방송사·채널 로고 대신 프로그램 이름을 쓴다
 * (로고는 상표·저작물이라 허락 없이 넣지 않는다. 설계 문서 '채널 썸네일·로고는 앱에 넣지 않음').
 * 흰 바탕 + 프로그램 색(lib/programColors — 17개가 서로 다른 색) 테두리·글자. 흐린 색이면 글자만 조금 진하게(readableOn).
 * (큰 외곽선 글자 블록은 12-11 목록·프로그램 탭에서 빼면서 지웠다)
 */

/** 글줄 안에 들어가는 작은 이름 배지(가게 카드 머리줄·가게 이름 옆) */
export function ProgramNameTag({ name, color, small }: { name: string; color: string; small?: boolean }) {
  const t = useTheme();
  return (
    <View style={[styles.tag, small && styles.tagSmall, { backgroundColor: t.badge, borderColor: color }]}>
      <Text style={[styles.tagText, small && styles.tagTextSmall, { color: readableOn(color, t.badge) }]} numberOfLines={1}>{name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: { borderRadius: 7, borderWidth: 1.5, paddingHorizontal: 6, paddingVertical: 1 },
  tagSmall: { borderRadius: 6, borderWidth: 1.2, paddingHorizontal: 5, paddingVertical: 0 },
  tagText: { fontSize: 11, fontWeight: '900', letterSpacing: -0.2 },
  tagTextSmall: { fontSize: 10 },
});
