import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { canLogin, useSessionStore } from '../store/session';
import { cardShadow, font, radius, tight, useTheme } from '../theme';
import { AttendancePopup } from './AttendancePopup';
import { LoginPopup } from './LoginPopup';

/** MY 탭 오른쪽 위: 로그인 전에는 로그인하기 버튼(팝업), 뒤에는 계정명과 포인트 한 줄(누르면 출석체크) */
export function AccountBadge() {
  const t = useTheme();
  const { token, user, refresh, checkReady } = useSessionStore();
  const [open, setOpen] = useState(false);
  useFocusEffect(useCallback(() => { refresh(); checkReady(); }, [refresh, checkReady]));

  if (!canLogin) return null;
  if (token) return user ? (
    <>
      {/* 열 때 다시 받아 자정이 지났으면 오늘 출석을 새로 할 수 있게 */}
      <Pressable onPress={() => { refresh(); setOpen(true); }} accessibilityRole="button" accessibilityLabel={`${user.nickname}, ${user.points.toLocaleString()}포인트, 출석체크 열기`} style={styles.me}>
        <Text style={[styles.name, { color: t.text }]} numberOfLines={1}>{user.nickname}</Text>
        <Text style={[styles.points, { color: t.onPill, backgroundColor: t.pill }]} numberOfLines={1}>{user.points.toLocaleString()}P</Text>
      </Pressable>
      <AttendancePopup open={open} onClose={() => setOpen(false)} />
    </>
  ) : null;
  return (
    <>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button" style={[styles.btn, cardShadow(t, 3), { backgroundColor: t.brand }]}>
        <Text style={[styles.btnText, { color: t.onBrand }]}>로그인하기</Text>
      </Pressable>
      <LoginPopup open={open} onClose={() => setOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  btn: { minHeight: 42, borderRadius: radius.pill, paddingHorizontal: 17, justifyContent: 'center' },
  btnText: { fontSize: font.small + 1, fontWeight: '800', letterSpacing: tight.body },
  me: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 7, flexShrink: 1 },
  name: { fontSize: font.body, fontWeight: '800', letterSpacing: tight.body, flexShrink: 1 },
  points: { fontSize: font.small + 1, fontWeight: '800', borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 4, overflow: 'hidden' },
});
