import { router } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';

import { clearBlocks } from '../api/reviews';
import { useReviewsStore } from '../store/reviews';
import { useSessionStore } from '../store/session';
import { cardShadow, font, radius, tight, useTheme } from '../theme';
import { SettingRow } from './SettingRow';

const fail = (e: unknown) => Alert.alert('처리하지 못했어요', e instanceof Error ? e.message : '잠시 뒤 다시 시도해 주세요');

/** MY '설정' 칸에 붙는 계정 줄: 로그인한 사람만 — 닉네임·가린 사람·탈퇴 */
export function AccountRows() {
  const { token, user, setUser, withdraw } = useSessionStore();
  if (!token) return null;

  const unblock = async () => {
    try {
      setUser(await clearBlocks(token));
      useReviewsStore.getState().changed();
    } catch (e) { fail(e); }
  };
  const leave = () => Alert.alert('탈퇴할까요?', '내가 쓴 후기와 출석, 포인트 적립 대상 기록이 모두 지워지고 되돌릴 수 없어요', [
    { text: '취소', style: 'cancel' },
    { text: '탈퇴', style: 'destructive', onPress: () => withdraw().catch(fail) },
  ]);
  return (
    <>
      {user ? <Pressable onPress={() => router.push('/nickname')} accessibilityRole="button"><SettingRow label="닉네임" value="바꾸기" line /></Pressable> : null}
      {user?.blockCount ? <Pressable onPress={unblock} accessibilityRole="button"><SettingRow label={`가린 사람 ${user.blockCount}명`} value="다시 보기" line /></Pressable> : null}
      <Pressable onPress={leave} accessibilityRole="button"><SettingRow label="회원 탈퇴" value="탈퇴하기" line /></Pressable>
    </>
  );
}

/** MY 맨 아래 로그아웃 버튼 */
export function LogoutButton() {
  const t = useTheme();
  const { token, logout } = useSessionStore();
  if (!token) return null;
  return (
    <Pressable onPress={logout} accessibilityRole="button" style={[styles.btn, cardShadow(t, 3), { backgroundColor: t.card }]}>
      <Text style={[styles.text, { color: t.text }]}>로그아웃</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { minHeight: 52, borderRadius: radius.button, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: font.body, fontWeight: '700', letterSpacing: tight.body },
});
