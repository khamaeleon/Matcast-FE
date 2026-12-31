import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';

import { ApiError } from '../src/api/client';
import { pickPhotos, uploadPhoto } from '../src/api/reviewPhotos';
import { createReview, updateReview } from '../src/api/reviews';
import { FormScreen, goBack, SubmitButton } from '../src/components/FormScreen';
import { LoginButton } from '../src/components/LoginButton';
import { PhotoPicker } from '../src/components/ReviewPhotos';
import { addPicked, PHOTOS_MAX, type FormPhoto } from '../src/lib/reviewPhotos';
import { REVIEW_MAX, REVIEW_MIN, reviewLength } from '../src/lib/reviews';
import { usePlacesStore } from '../src/store/places';
import { useReviewsStore } from '../src/store/reviews';
import { useSessionStore } from '../src/store/session';
import { cardShadow, font, radius, useTheme } from '../src/theme';

/** 후기 쓰기·고치기. 쓰다 나가면 글과 사진을 남겨 두었다가 다시 열 때 보여 준다(앱을 끄기 전까지) */
export default function ReviewScreen() {
  const t = useTheme();
  const params = useLocalSearchParams<{ placeId: string; reward?: string }>();
  const placeId = Number(params.placeId);
  const place = usePlacesStore((s) => s.places.find((p) => p.id === placeId));
  const token = useSessionStore((s) => s.token);
  const [editing] = useState(() => useReviewsStore.getState().editing);
  const [body, setBody] = useState(() => editing?.body ?? useReviewsStore.getState().drafts[placeId]?.body ?? '');
  const [photos, setPhotos] = useState<FormPhoto[]>(() => (editing ? (editing.photos ?? []).map((p) => ({ id: p.key, saved: p })) : useReviewsStore.getState().drafts[placeId]?.photos ?? []));
  const [busy, setBusy] = useState(false);
  /** 올리는 중인 사진의 순서(1부터) */
  const [step, setStep] = useState(0);
  const length = reviewLength(body);
  const ok = length >= REVIEW_MIN && length <= REVIEW_MAX && !busy;

  const change = (next: { body?: string; photos?: FormPhoto[] }) => {
    const draft = { body, photos, ...next };
    setBody(draft.body);
    setPhotos(draft.photos);
    if (!editing) useReviewsStore.getState().setDraft(placeId, draft);
  };
  const add = async () => {
    try {
      const picked = await pickPhotos(PHOTOS_MAX - photos.length);
      if (picked.length) change({ photos: addPicked(photos, picked) });
    } catch {
      Alert.alert('사진첩을 열지 못했어요', '잠시 뒤 다시 시도해 주세요');
    }
  };
  const submit = async () => {
    if (!ok || !token) return;
    setBusy(true);
    try {
      // 한 장씩 올린다. 중간에 실패해도 올린 사진은 기억해 두어 다시 누르면 나머지만 올린다
      let list = photos;
      for (const [i, p] of photos.entries()) {
        if (p.saved) continue;
        setStep(i + 1);
        const saved = await uploadPhoto(p.uri!, token);
        list = list.map((x) => (x.id === p.id ? { ...x, saved } : x));
        change({ photos: list });
      }
      setStep(0);
      const keys = list.map((p) => p.saved!.key);
      if (editing) await updateReview(editing.id, body, keys, token);
      else {
        await createReview(placeId, body, keys, token);
        useReviewsStore.getState().setDraft(placeId, { body: '', photos: [] });
      }
      useReviewsStore.getState().changed();
      useSessionStore.getState().refresh();
      goBack();
    } catch (e) {
      setBusy(false);
      setStep(0);
      if (e instanceof ApiError && e.status === 401) useSessionStore.getState().clear(); // 쓴 글은 그대로 두고 로그인 버튼을 보여 준다
      else Alert.alert('등록하지 못했어요', e instanceof Error ? e.message : '잠시 뒤 다시 시도해 주세요');
    }
  };

  return (
    <FormScreen title={editing ? '후기 고치기' : '후기 쓰기'}>
      <Text style={[styles.place, { color: t.sub }]} numberOfLines={2}>{place?.name}</Text>
      <View>
        <Text style={[styles.more, { color: t.accent }]}>{params.reward === 'all' || params.reward === 'photo' ? '사진도 함께 올리면 포인트를 더 드려요' : '사진'}</Text>
        <PhotoPicker photos={photos} disabled={busy} onAdd={add} onRemove={(id) => change({ photos: photos.filter((p) => p.id !== id) })} />
      </View>
      <TextInput value={body} onChangeText={(v) => change({ body: v })} editable={!busy} multiline autoFocus={!!token} textAlignVertical="top" accessibilityLabel="후기"
        placeholder="무엇을 드셨나요? 맛과 양, 기다린 시간처럼 다음 손님에게 도움이 될 이야기를 남겨 주세요" placeholderTextColor={t.sub}
        style={[styles.input, cardShadow(t), { color: t.text, backgroundColor: t.card }]} />
      <Text style={[styles.count, { color: length > REVIEW_MAX ? t.danger : t.sub }]}>
        {length < REVIEW_MIN ? `${REVIEW_MIN}자 이상 적어 주세요, ` : ''}{length} / {REVIEW_MAX}
      </Text>
      {token ? (
        <SubmitButton label={step ? `사진 올리는 중 ${step} / ${photos.length}` : busy ? '올리는 중' : editing ? '고친 후기 저장' : params.reward === 'all' ? '후기 올리고 포인트 받기' : '후기 올리기'} ok={ok} busy={busy} onPress={submit} />
      ) : <LoginButton />}
      {editing ? null : <Text style={[styles.hint, { color: t.sub }]}>가게마다 한 번 포인트 적립 대상이 돼요.{"\n"}포인트는 준비가 끝나면 드려요</Text>}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  place: { fontSize: font.body, fontWeight: '700' },
  more: { fontSize: font.small + 1, fontWeight: '700' },
  input: { minHeight: 190, maxHeight: 280, borderRadius: radius.card, padding: 16, fontSize: 16, lineHeight: 25 },
  count: { fontSize: font.small, textAlign: 'right' },
  hint: { fontSize: font.small, lineHeight: 20, textAlign: 'center' },
});
