import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput } from 'react-native';

import { updateNickname } from '../src/api/reviews';
import { FormScreen, goBack, SubmitButton } from '../src/components/FormScreen';
import { useReviewsStore } from '../src/store/reviews';
import { useSessionStore } from '../src/store/session';
import { cardShadow, font, radius, useTheme } from '../src/theme';

/** 닉네임 바꾸기(MY 탭에서 연다) */
export default function NicknameScreen() {
  const t = useTheme();
  const { token, user, setUser } = useSessionStore();
  const [name, setName] = useState(user?.nickname ?? '');
  const [busy, setBusy] = useState(false);
  const ok = !!token && !busy && name.trim().length >= 2;
  const save = async () => {
    if (!ok || !token) return;
    setBusy(true);
    try {
      setUser(await updateNickname(name.trim(), token));
      useReviewsStore.getState().changed(); // 열려 있는 후기의 내 이름도 바뀌게
      goBack();
    } catch (e) {
      setBusy(false);
      Alert.alert('바꾸지 못했어요', e instanceof Error ? e.message : '잠시 뒤 다시 시도해 주세요');
    }
  };
  return (
    <FormScreen title="닉네임 바꾸기">
      <TextInput value={name} onChangeText={setName} maxLength={12} autoFocus onSubmitEditing={save} accessibilityLabel="닉네임" returnKeyType="done"
        style={[styles.input, cardShadow(t), { color: t.text, backgroundColor: t.card }]} />
      <Text style={[styles.hint, { color: t.sub }]}>후기에 보이는 이름이에요. 2자에서 12자까지 쓸 수 있어요</Text>
      <SubmitButton label={busy ? '저장하는 중' : '저장'} ok={ok} busy={busy} onPress={save} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  input: { minHeight: 54, borderRadius: radius.button, paddingHorizontal: 16, fontSize: 17 },
  hint: { fontSize: font.small, lineHeight: 20 },
});
