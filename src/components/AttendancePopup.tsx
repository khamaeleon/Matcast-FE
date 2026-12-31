import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text } from 'react-native';

import { useSessionStore } from '../store/session';
import { font, radius, tight, useTheme } from '../theme';
import { Popup } from './Popup';
import { TextButton } from './Reviews';

/** 출석체크 팝업(하루 한 번). 포인트는 아직 주지 않아 몇 포인트인지 쓰지 않는다 */
export function AttendancePopup({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTheme();
  const { user, attend } = useSessionStore();
  const [busy, setBusy] = useState(false);
  const done = !!user?.attendedToday;
  const count = user?.attendanceCount ?? 0;

  const onPress = async () => {
    setBusy(true);
    try {
      await attend();
    } catch (e) {
      Alert.alert('출석체크를 하지 못했어요', e instanceof Error ? e.message : '잠시 뒤 다시 시도해 주세요');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Popup open={open} onClose={onClose} title={done ? '내일 또 만나요' : '오늘도 오셨네요'}>
      <Text accessibilityLiveRegion="polite" style={[styles.text, { color: t.sub }]}>{`${count ? `지금까지 ${count.toLocaleString()}번 출석했어요` : '하루에 한 번 출석할 수 있어요'}.\n출석 포인트는 준비가 끝나면 드려요`}</Text>
      <Pressable onPress={onPress} disabled={busy || done} accessibilityRole="button" accessibilityState={{ busy, disabled: busy || done }}
        style={[styles.btn, { backgroundColor: done ? t.soft : t.brand }]}>
        {busy ? <ActivityIndicator color={t.onBrand} /> : <Text style={[styles.btnText, { color: done ? t.sub : t.onBrand }]}>{done ? '출석 완료' : '출석체크'}</Text>}
      </Pressable>
      <TextButton label="닫기" onPress={onClose} center />
    </Popup>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: font.body, lineHeight: 22, textAlign: 'center', marginBottom: 4 },
  btn: { minHeight: 52, borderRadius: radius.button, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, alignSelf: 'stretch' },
  btnText: { fontSize: 17, fontWeight: '800', letterSpacing: tight.body },
});
