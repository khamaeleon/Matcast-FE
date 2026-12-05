import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';

import { floating, useTheme } from '../theme';

/** 내 위치로 이동 — 지도 위에 떠 있는 흰 원 (권한이 없으면 화면이 다시 요청) */
export function LocateButton({ onPress, bottom }: { onPress: () => void; bottom: number }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} style={[styles.btn, floating(t), { backgroundColor: t.card, bottom }]} accessibilityLabel="내 위치">
      <Ionicons name="navigate" size={22} color={t.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { position: 'absolute', right: 16, width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
});
