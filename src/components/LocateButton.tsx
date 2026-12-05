import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '../theme';

/** 내 위치로 이동 (권한이 없으면 화면이 다시 요청) */
export function LocateButton({ onPress, bottom }: { onPress: () => void; bottom: number }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} style={[styles.btn, { backgroundColor: t.card, bottom }]} accessibilityLabel="내 위치">
      <Ionicons name="locate" size={22} color={t.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    position: 'absolute', right: 16, width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
    elevation: 6, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 2 },
  },
});
