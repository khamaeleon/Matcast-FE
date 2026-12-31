import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { cardShadow, display, radius, useTheme } from '../theme';

/** 화면 가운데 뜨는 팝업. 바깥이나 뒤로 가기를 누르면 닫힌다 */
export function Popup({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={styles.root}>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="닫기" style={[StyleSheet.absoluteFill, { backgroundColor: t.dim, opacity: 0.5 }]} />
        <View accessibilityViewIsModal style={[styles.box, cardShadow(t), { backgroundColor: t.card }]}>
          <Text accessibilityRole="header" style={[styles.title, { color: t.text }]}>{title}</Text>
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  box: { width: '100%', maxWidth: 380, borderRadius: radius.card, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 10, gap: 12, alignItems: 'center' },
  title: { ...display, fontSize: 23, textAlign: 'center' },
});
