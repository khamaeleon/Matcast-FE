import { ActivityIndicator, Alert, Pressable, StyleSheet, Text } from 'react-native';

import { useSessionStore } from '../store/session';
import { tight, useTheme } from '../theme';
import { Icon } from './Icon';

/** 카카오 로그인 버튼. 로그인하면 onDone */
export function LoginButton({ onDone, label = '카카오 로그인' }: { onDone?: () => void; label?: string }) {
  const t = useTheme();
  const { login, busy } = useSessionStore();
  const onPress = async () => {
    try {
      if (await login()) onDone?.();
    } catch (e) {
      Alert.alert('로그인하지 못했어요', e instanceof Error ? e.message : '잠시 뒤 다시 시도해 주세요');
    }
  };
  return (
    <Pressable onPress={onPress} disabled={busy} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ busy }}
      style={[styles.btn, { backgroundColor: t.kakao }]}>
      {busy ? <ActivityIndicator color={t.onKakao} /> : <Icon name="chat" size={20} color={t.onKakao} />}
      <Text style={[styles.text, { color: t.onKakao }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { minHeight: 48, borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 20, alignSelf: 'stretch' },
  text: { fontSize: 16, fontWeight: '700', letterSpacing: tight.body },
});
