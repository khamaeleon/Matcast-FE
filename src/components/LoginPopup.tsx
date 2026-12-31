import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { useSessionStore } from '../store/session';
import { cardShadow, display, font, radius, useTheme } from '../theme';
import { LoginButton } from './LoginButton';
import { TextButton } from './Reviews';

/** 화면 가운데 뜨는 카카오 로그인 팝업. 바깥이나 뒤로 가기를 누르면 닫힌다 */
export function LoginPopup({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTheme();
  const ready = useSessionStore((s) => s.ready);
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={styles.root}>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="닫기" style={[StyleSheet.absoluteFill, { backgroundColor: t.dim, opacity: 0.5 }]} />
        <View accessibilityViewIsModal style={[styles.box, cardShadow(t), { backgroundColor: t.card }]}>
          <Text accessibilityRole="header" style={[styles.title, { color: t.text }]}>카카오로 로그인하기</Text>
          <Text style={[styles.text, { color: t.sub }]}>{ready ? '로그인하면 후기를 보고 쓸 수 있고,\n내가 쓴 후기는 포인트 적립 대상이 돼요' : '로그인을 준비하고 있어요.\n조금만 기다려 주세요'}</Text>
          {ready ? <LoginButton onDone={onClose} /> : null}
          <TextButton label={ready ? '나중에 하기' : '닫기'} onPress={onClose} center />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  box: { width: '100%', maxWidth: 380, borderRadius: radius.card, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 10, gap: 12, alignItems: 'center' },
  title: { ...display, fontSize: 23 },
  text: { fontSize: font.body, lineHeight: 22, textAlign: 'center', marginBottom: 4 },
});
