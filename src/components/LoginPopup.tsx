import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { PRIVACY_URL } from '../api/client';
import { GOOGLE_G } from '../art/google';
import { openWeb } from '../lib/links';
import type { LoginProvider } from '../lib/logins';
import { useSessionStore } from '../store/session';
import { font, tight, useTheme } from '../theme';
import { Icon } from './Icon';
import { Popup } from './Popup';
import { TextButton } from './Reviews';

/** 로그인 방법을 고르는 팝업. 서버에 켜져 있는 것만 보인다. 만 14세 이상인지 체크해야 로그인한다(서버에 남기지 않는다). 로그인하면 닫고 onDone */
export function LoginPopup({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone?: () => void }) {
  const t = useTheme();
  const { logins, checkLogins } = useSessionStore();
  const [adult, setAdult] = useState(false);
  const [missed, setMissed] = useState(false); // 체크하지 않고 로그인을 눌렀다
  useEffect(() => {
    if (!open) return;
    setAdult(false);
    setMissed(false);
    checkLogins();
  }, [open, checkLogins]);
  const done = () => {
    onClose();
    onDone?.();
  };
  return (
    <Popup open={open} onClose={onClose} title="로그인하기">
      <Text style={[styles.lead, { color: t.sub }]}>{logins.length ? '로그인하면 후기를 보고 쓸 수 있고,\n내가 쓴 후기는 포인트 적립 대상이 돼요' : '로그인을 준비하고 있어요.\n조금만 기다려 주세요'}</Text>
      {logins.length ? (
        <View style={styles.age}>
          <Pressable onPress={() => { setAdult(!adult); setMissed(false); }} accessibilityRole="checkbox" accessibilityState={{ checked: adult }} style={styles.ageRow}>
            <View style={[styles.box, { borderColor: missed ? t.danger : adult ? t.brand : t.sub, backgroundColor: adult ? t.brand : t.card }]}>
              {adult ? <Icon name="check" size={16} color={t.onBrand} /> : null}
            </View>
            <Text style={[styles.ageText, { color: t.text }]}>만 14세 이상이에요</Text>
          </Pressable>
          {missed ? <Text accessibilityLiveRegion="polite" style={[styles.missed, { color: t.danger }]}>만 14세 이상이면 체크해 주세요</Text> : null}
        </View>
      ) : null}
      {logins.map((p) => <ProviderButton key={p} provider={p} onDone={done} blocked={adult ? undefined : () => setMissed(true)} />)}
      <TextButton label="개인정보처리방침 보기" onPress={() => openWeb(PRIVACY_URL)} center />
      <TextButton label={logins.length ? '나중에 하기' : '닫기'} onPress={onClose} center />
    </Popup>
  );
}

/** 카카오·구글 버튼 — 색과 표시는 각 회사의 로그인 버튼 지침을 따른다 */
function ProviderButton({ provider, onDone, blocked }: { provider: LoginProvider; onDone: () => void; /** 있으면 로그인하지 않고 이것을 부른다 */ blocked?: () => void }) {
  const t = useTheme();
  const { login, busy } = useSessionStore();
  const kakao = provider === 'kakao';
  const color = kakao ? t.onKakao : t.onGoogle;
  const onPress = async () => {
    if (blocked) return blocked();
    try {
      if (await login(provider)) onDone();
    } catch (e) {
      Alert.alert('로그인하지 못했어요', e instanceof Error ? e.message : '잠시 뒤 다시 시도해 주세요');
    }
  };
  return (
    <Pressable onPress={onPress} disabled={!!busy} accessibilityRole="button" accessibilityState={{ busy: busy === provider, disabled: !!busy }}
      style={[styles.btn, kakao ? { backgroundColor: t.kakao, borderColor: t.kakao } : { backgroundColor: t.google, borderColor: t.googleLine }]}>
      {busy === provider ? <ActivityIndicator color={color} /> : kakao ? <Icon name="chat" size={20} color={color} /> : <SvgXml xml={GOOGLE_G} width={20} height={20} />}
      <Text style={[styles.text, { color }]}>{kakao ? '카카오 로그인' : 'Google 계정으로 로그인'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  lead: { fontSize: font.body, lineHeight: 22, textAlign: 'center', marginBottom: 4 },
  age: { alignSelf: 'stretch', alignItems: 'center' },
  ageRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 },
  box: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  ageText: { fontSize: font.body, fontWeight: '700', letterSpacing: tight.body, flexShrink: 1 },
  missed: { fontSize: font.small, fontWeight: '600', textAlign: 'center' },
  btn: { minHeight: 50, borderRadius: 12, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, paddingHorizontal: 16, alignSelf: 'stretch' },
  text: { fontSize: 16, fontWeight: '700', letterSpacing: tight.body },
});
