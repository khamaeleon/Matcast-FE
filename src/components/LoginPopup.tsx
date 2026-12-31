import { StyleSheet, Text } from 'react-native';

import { useSessionStore } from '../store/session';
import { font, useTheme } from '../theme';
import { LoginButton } from './LoginButton';
import { Popup } from './Popup';
import { TextButton } from './Reviews';

/** 카카오 로그인 팝업 */
export function LoginPopup({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTheme();
  const ready = useSessionStore((s) => s.ready);
  return (
    <Popup open={open} onClose={onClose} title="카카오로 로그인하기">
      <Text style={[styles.text, { color: t.sub }]}>{ready ? '로그인하면 후기를 보고 쓸 수 있고,\n내가 쓴 후기는 포인트 적립 대상이 돼요' : '로그인을 준비하고 있어요.\n조금만 기다려 주세요'}</Text>
      {ready ? <LoginButton onDone={onClose} /> : null}
      <TextButton label={ready ? '나중에 하기' : '닫기'} onPress={onClose} center />
    </Popup>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: font.body, lineHeight: 22, textAlign: 'center', marginBottom: 4 },
});
