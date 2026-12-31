import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { cardShadow, display, GUTTER, useTheme } from '../theme';
import { Icon } from './Icon';

export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

/** 글을 쓰는 화면의 틀: 뒤로 버튼과 제목, 키보드가 올라오면 그만큼 줄어드는 스크롤 */
export function FormScreen({ title, children }: { title: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.head}>
          <Pressable onPress={goBack} hitSlop={6} style={[styles.back, cardShadow(t, 3), { backgroundColor: t.card }]} accessibilityRole="button" accessibilityLabel="뒤로"><Icon name="back" size={24} /></Pressable>
          <Text accessibilityRole="header" style={[styles.title, { color: t.text }]} numberOfLines={1}>{title}</Text>
        </View>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** 맨 아래 큰 저장 버튼. ok 가 아니면 누를 수 없다 */
export function SubmitButton({ label, ok, busy, onPress }: { label: string; ok: boolean; busy: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} disabled={!ok} accessibilityRole="button" accessibilityState={{ disabled: !ok, busy }}
      style={[styles.submit, ok && cardShadow(t, 4), { backgroundColor: ok ? t.brand : t.soft }]}>
      <Text style={[styles.submitText, { color: ok ? t.onBrand : t.sub }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: GUTTER, paddingTop: 12, paddingBottom: 32, gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  title: { ...display, fontSize: 25, flex: 1 },
  submit: { minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  submitText: { fontSize: 16, fontWeight: '800' },
});
