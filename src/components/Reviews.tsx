import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { ApiError } from '../api/client';
import type { Place } from '../api/places';
import { blockAuthor, deleteReview, fetchReviews, reportReview, type ReportReason, type Review, type ReviewPage } from '../api/reviews';
import { ago } from '../lib/reviews';
import { useReviewsStore } from '../store/reviews';
import { canLogin, useSessionStore } from '../store/session';
import { cardShadow, display, font, radius, tight, useTheme } from '../theme';
import { LoginButton } from './LoginButton';
import { ReviewPhotos } from './ReviewPhotos';

const REASONS: [ReportReason, string][] = [['spam', '광고·도배'], ['abuse', '욕설·비방'], ['privacy', '개인정보'], ['other', '기타']];
const message = (e: unknown) => (e instanceof Error ? e.message : '잠시 뒤 다시 시도해 주세요');

/**
 * 가게 후기. 로그인 전에는 개수와 흐린 글 2개, 그 위의 로그인하기 버튼만 보인다.
 * 흐린 글은 서버가 준 뜻 없는 글자라 실제 후기는 기기에 오지 않는다.
 */
export function Reviews({ place }: { place: Place }) {
  const t = useTheme();
  const token = useSessionStore((s) => s.token);
  const version = useReviewsStore((s) => s.version);
  const [page, setPage] = useState<ReviewPage | null>(null);
  /** missing: 서버에 아직 후기 기능이 없음 */
  const [failed, setFailed] = useState<'error' | 'missing' | null>(null);
  const [more, setMore] = useState(false);
  const request = useRef(0);

  const load = useCallback(async () => {
    const id = ++request.current;
    setFailed(null);
    try {
      const p = await fetchReviews(place.id, token);
      if (id === request.current) setPage(p);
    } catch (e) {
      if (id !== request.current) return;
      const status = e instanceof ApiError ? e.status : 0;
      if (status === 401 && token) return void useSessionStore.getState().clear(); // token 이 바뀌어 가린 모습으로 다시 받는다
      setFailed(status === 404 ? 'missing' : 'error');
    }
  }, [place.id, token]);
  // 로그인·로그아웃하면 앞 상태의 글이 남지 않게 비우고 다시 받는다
  useEffect(() => { setPage(null); }, [token]);
  useEffect(() => {
    load();
    return () => { request.current += 1; };
  }, [load, version]);

  const loadMore = async () => {
    if (!page || page.locked || !page.next || more) return;
    const id = request.current;
    setMore(true);
    try {
      const p = await fetchReviews(place.id, token, page.next);
      if (id === request.current && !p.locked) setPage({ ...p, reviews: [...page.reviews, ...p.reviews] });
    } catch (e) {
      Alert.alert('후기를 더 불러오지 못했어요', message(e));
    }
    setMore(false);
  };
  const write = (review: Review | null) => {
    useReviewsStore.getState().edit(review);
    router.push({ pathname: '/review', params: { placeId: String(place.id), reward: page && !page.locked ? page.reward : undefined } });
  };

  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <Text accessibilityRole="header" style={[styles.h2, { color: t.text }]}>후기{page?.count ? ` ${page.count.toLocaleString()}` : ''}</Text>
        {page && !page.locked ? (
          <Pressable onPress={() => write(null)} accessibilityRole="button" style={[styles.write, cardShadow(t, 3), { backgroundColor: t.brand }]}>
            <Text style={[styles.writeText, { color: t.onBrand }]}>{page.reward === 'all' ? '후기 쓰고 포인트 받기' : '후기 쓰기'}</Text>
          </Pressable>
        ) : null}
      </View>

      {page && !page.locked && (page.reward === 'all' || page.reward === 'photo') ? (
        <Text style={[styles.sub, styles.reward, { color: t.accent }]}>{page.reward === 'all' ? '사진도 함께 올리면 포인트를 더 드려요' : '내 후기에 사진을 더하면 포인트를 더 드려요'}</Text>
      ) : null}

      {failed && !page ? (
        <View style={[styles.note, { backgroundColor: t.soft }]}>
          <Text style={[styles.sub, { color: t.sub }]}>{failed === 'missing' ? '후기를 남길 수 있게 준비하고 있어요' : '후기를 불러오지 못했어요'}</Text>
          {failed === 'error' ? <TextButton label="다시 시도" onPress={load} /> : null}
        </View>
      ) : !page ? <View style={[styles.wait, { backgroundColor: t.soft }]} /> : page.locked ? <Locked page={page} /> : (
        <>
          {page.reviews.length ? page.reviews.map((r) => <Item key={r.id} review={r} onEdit={() => write(r)} />)
            : <Text style={[styles.note, styles.sub, { color: t.sub, backgroundColor: t.soft }]}>아직 후기가 없어요. 첫 후기를 남겨 주세요</Text>}
          {page.next ? <TextButton label={more ? '불러오는 중' : '후기 더 보기'} onPress={loadMore} center /> : null}
        </>
      )}
    </View>
  );
}

/** 로그인 전: 흐린 글 위에 로그인하기 버튼. 후기가 없으면 한 줄 안내와 버튼 */
function Locked({ page }: { page: Extract<ReviewPage, { locked: true }> }) {
  const t = useTheme();
  const usable = useSessionStore((s) => s.logins.length > 0) && canLogin;
  // 앱을 켤 때 확인하지 못했으면 다시 묻는다
  useEffect(() => { useSessionStore.getState().checkLogins(); }, []);
  const action = usable ? <LoginButton compact />
    : <Text style={[styles.sub, styles.soon, { color: t.sub, backgroundColor: t.soft }]}>{canLogin ? '로그인을 준비하고 있어요' : '맛캐스트 앱에서 로그인해 주세요'}</Text>;
  if (!page.previews.length) {
    return (
      <View style={[styles.empty, { backgroundColor: t.soft }]}>
        <Text style={[styles.sub, { color: t.sub }]}>아직 후기가 없어요</Text>
        {action}
      </View>
    );
  }
  return (
    <View>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.previews}>
        {page.previews.map((text, i) => (
          <View key={i} style={[styles.card, cardShadow(t), { backgroundColor: t.card }]}>
            {/* 글자는 거의 투명하게 하고 번진 그림자만 남긴다. 'transparent' 는 안드로이드가 검은 글자로 그린다 */}
            <Text style={[styles.name, styles.blur, { color: t.faint, textShadowColor: t.blur }]}>맛손님</Text>
            <Text style={[styles.body, styles.blur, { color: t.faint, textShadowColor: t.blur }]} numberOfLines={3}>{text}</Text>
          </View>
        ))}
      </View>
      <View pointerEvents="box-none" style={styles.over}>{action}</View>
    </View>
  );
}

function Item({ review: r, onEdit }: { review: Review; onEdit: () => void }) {
  const t = useTheme();
  const [menu, setMenu] = useState(false);
  const [busy, setBusy] = useState(false);
  const run = async (work: (token: string) => Promise<unknown>, done: () => void) => {
    const { token } = useSessionStore.getState();
    if (!token || busy) return;
    setBusy(true);
    try {
      await work(token);
      done();
    } catch (e) {
      Alert.alert('처리하지 못했어요', message(e));
    }
    setBusy(false);
  };
  const { changed } = useReviewsStore.getState();
  const remove = () => Alert.alert('후기를 지울까요?', '지운 후기는 되돌릴 수 없고 포인트 적립 대상에서도 빠져요', [
    { text: '취소', style: 'cancel' },
    { text: '지우기', style: 'destructive', onPress: () => run((k) => deleteReview(r.id, k), () => { changed(); useSessionStore.getState().refresh(); }) },
  ]);
  const block = () => Alert.alert('이 사람의 후기를 모두 가릴까요?', 'MY 에서 다시 보이게 할 수 있어요', [
    { text: '취소', style: 'cancel' },
    { text: '가리기', style: 'destructive', onPress: () => run((k) => blockAuthor(r.id, k), () => { changed(); useSessionStore.getState().refresh(); }) },
  ]);
  return (
    <View style={[styles.card, cardShadow(t), { backgroundColor: t.card }]}>
      <View style={styles.itemHead}>
        <Text style={[styles.name, { color: t.text }]} numberOfLines={1}>{r.nickname}{r.mine ? ' (나)' : ''}</Text>
        <Text style={[styles.time, { color: t.sub }]}>{ago(r.createdAt)}{r.edited ? ', 고침' : ''}</Text>
      </View>
      <Text style={[styles.body, { color: t.text }]}>{r.body}</Text>
      {r.photos?.length ? <ReviewPhotos photos={r.photos} /> : null}
      <View style={styles.actions}>
        {r.mine ? <><TextButton label="고치기" onPress={onEdit} /><TextButton label="지우기" onPress={remove} /></>
          : menu ? (
            <>
              <Text style={[styles.sub, styles.reason, { color: t.sub }]}>신고 이유</Text>
              {REASONS.map(([reason, label]) => <TextButton key={reason} label={label}
                onPress={() => run((k) => reportReview(r.id, reason, k), () => { setMenu(false); Alert.alert('신고했어요', '확인하고 문제가 있으면 숨길게요'); })} />)}
              <TextButton label="닫기" onPress={() => setMenu(false)} />
            </>
          ) : <><TextButton label="신고" onPress={() => setMenu(true)} /><TextButton label="이 사람 글 가리기" onPress={block} /></>}
      </View>
    </View>
  );
}

export function TextButton({ label, onPress, center = false }: { label: string; onPress: () => void; center?: boolean }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[styles.textBtn, center && { alignSelf: 'center' }]}>
      <Text style={[styles.textBtnText, { color: t.accent }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { gap: 11, marginTop: 14 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 40 },
  h2: { ...display, fontSize: 21 },
  write: { minHeight: 40, borderRadius: radius.pill, paddingHorizontal: 16, justifyContent: 'center' },
  writeText: { fontSize: font.small + 1, fontWeight: '800' },
  reward: { fontWeight: '700', marginTop: -4 },
  wait: { height: 96, borderRadius: radius.card },
  note: { borderRadius: radius.button, padding: 16, gap: 4, overflow: 'hidden' },
  sub: { fontSize: font.small, lineHeight: 20 },
  previews: { gap: 11 },
  card: { borderRadius: radius.card, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 14, gap: 6 },
  blur: { textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 14 },
  over: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  soon: { borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 9, overflow: 'hidden' },
  empty: { borderRadius: radius.card, padding: 18, gap: 12, alignItems: 'center' },
  itemHead: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  name: { fontSize: font.body, fontWeight: '800', letterSpacing: tight.body, flexShrink: 1 },
  time: { fontSize: font.small - 1 },
  body: { fontSize: font.body, lineHeight: 23 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, marginBottom: -8 },
  reason: { alignSelf: 'center' },
  textBtn: { minHeight: 40, justifyContent: 'center' },
  textBtnText: { fontSize: font.small, fontWeight: '700' },
});
