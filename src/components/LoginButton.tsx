import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { cardShadow, font, radius, tight, useTheme } from '../theme';
import { LoginPopup } from './LoginPopup';

/** '로그인하기' 버튼 — 앱의 모든 로그인은 이 버튼 하나로 시작하고, 카카오·구글은 팝업에서 고른다. compact 는 화면 제목 옆의 작은 것 */
export function LoginButton({ onDone, compact = false }: { onDone?: () => void; compact?: boolean }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable onPress={() => setOpen(true)} accessibilityRole="button"
        style={[styles.btn, compact ? styles.compact : styles.wide, cardShadow(t, compact ? 3 : 4), { backgroundColor: t.brand }]}>
        <Text style={[compact ? styles.textCompact : styles.text, { color: t.onBrand }]}>로그인하기</Text>
      </Pressable>
      <LoginPopup open={open} onClose={() => setOpen(false)} onDone={onDone} />
    </>
  );
}

const styles = StyleSheet.create({
  btn: { borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  wide: { minHeight: 52, paddingHorizontal: 20, alignSelf: 'stretch' },
  compact: { minHeight: 42, paddingHorizontal: 17 },
  text: { fontSize: 16, fontWeight: '800', letterSpacing: tight.body },
  textCompact: { fontSize: font.small + 1, fontWeight: '800', letterSpacing: tight.body },
});
