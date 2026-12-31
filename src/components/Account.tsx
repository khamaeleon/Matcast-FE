import { router } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { clearBlocks } from '../api/reviews';
import { useReviewsStore } from '../store/reviews';
import { useSessionStore } from '../store/session';
import { font, tight, useTheme } from '../theme';
import { TextButton } from './Reviews';

const fail = (e: unknown) => Alert.alert('처리하지 못했어요', e instanceof Error ? e.message : '잠시 뒤 다시 시도해 주세요');

/** MY 탭의 '후기와 포인트': 로그인한 사람만 — 닉네임·포인트·내 후기·로그아웃·탈퇴 */
export function Account() {
  const t = useTheme();
  const { token, user, setUser, logout, withdraw } = useSessionStore();
  if (!token) return null;

  const unblock = async () => {
    try {
      setUser(await clearBlocks(token));
      useReviewsStore.getState().changed();
    } catch (e) { fail(e); }
  };
  const leave = () => Alert.alert('탈퇴할까요?', '내가 쓴 후기와 포인트 적립 대상 기록이 모두 지워지고 되돌릴 수 없어요', [
    { text: '취소', style: 'cancel' },
    { text: '탈퇴', style: 'destructive', onPress: () => withdraw().catch(fail) },
  ]);
  return (
    <View style={styles.box}>
      <View style={styles.row}>
        <Text style={[styles.name, { color: t.text }]} numberOfLines={1}>{user?.nickname ?? '불러오는 중'}</Text>
        {user ? <TextButton label="닉네임 바꾸기" onPress={() => router.push('/nickname')} /> : null}
      </View>
      {user ? <Text style={[styles.text, { color: t.sub }]}>{`내 포인트 ${user.points.toLocaleString()}P, 적립 예정 가게 ${user.rewardCount.toLocaleString()}곳\n내 후기 ${user.reviewCount.toLocaleString()}개\n가게마다 한 번 적립 대상이 돼요. 포인트는 준비가 끝나면 드려요`}</Text> : null}
      <View style={styles.links}>
        {user?.blockCount ? <TextButton label={`가린 사람 ${user.blockCount}명 다시 보기`} onPress={unblock} /> : null}
        <TextButton label="로그아웃" onPress={logout} />
        <TextButton label="탈퇴" onPress={leave} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingVertical: 10, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14 },
  name: { fontSize: 17, fontWeight: '800', letterSpacing: tight.body, flexShrink: 1 },
  text: { fontSize: font.small, lineHeight: 20 },
  links: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18 },
});
