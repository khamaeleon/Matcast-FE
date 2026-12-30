import { useEffect, useState, type ReactNode } from 'react';
import { Linking, Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { EMPTY_DETAILS, getPlaceDetails, type PlaceDetails } from '../api/details';
import type { Place } from '../api/places';
import { placeLine } from '../lib/carousel';
import { distanceMeters, formatDistance } from '../lib/geo';
import { appearanceLine, appearanceTitle, kakaoPlaceUrl, openDirections, videoUrl } from '../lib/links';
import { useLocationStore } from '../store/location';
import { useSavedStore } from '../store/saved';
import { cardShadow, display, font, GUTTER, radius, tight, useTheme } from '../theme';
import { DetailAdSlot } from './AdSlot';
import { BroadcastPill } from './BroadcastPill';
import { FoodImage } from './FoodImage';
import { Icon, type IconName } from './Icon';
import { IconAction } from './IconAction';
import { PhotoSkeleton } from './Skeleton';
import { PhotoStrip } from './PhotoStrip';
import { ProgramIcon } from './ProgramIcon';
import { Stamp } from './Stamp';

const open = (url: string) => Linking.openURL(url).catch(() => {});

type Props = {
  place: Place;
  /** 지도 시트 안이면 true — 이름은 시트 머리에 있고, 대표 이미지는 낮게(절반 높이에서도 버튼까지 보이게) */
  sheet?: boolean;
  /** 지금 보이는지 — 닫힌 시트에서는 김을 멈춘다 */
  active?: boolean;
  /** 광고를 불러도 되는지 — 지도 시트는 끝까지 올렸을 때만(카드만 넘길 때 보이지 않는 광고를 요청하지 않게) */
  showAd?: boolean;
};

/**
 * 가게 상세 내용 — 가게 상세 화면과 지도 탭의 끌어올리는 시트가 같이 쓴다.
 * 가게가 바뀌면 key 를 바꿔 새로 그린다(앞 가게의 도장·튀는 움직임이 다음 가게에서 나오지 않게).
 */
export function PlaceDetail({ place, sheet = false, active = true, showAd = true }: Props) {
  const t = useTheme();
  // 한 번 부른 광고는 시트를 내려도 둔다(올릴 때마다 새로 요청하지 않게)
  const [adOn, setAdOn] = useState(showAd);
  if (showAd && !adOn) setAdOn(true);
  const me = useLocationStore((s) => s.me);
  const isSaved = useSavedStore((s) => s.saved.includes(place.id));
  const isVisited = useSavedStore((s) => s.visited.includes(place.id));
  const toggle = useSavedStore((s) => s.toggle);
  const kakaoUrl = kakaoPlaceUrl(place);
  const share = () => Share.share({ message: [place.name, place.address, kakaoUrl].filter(Boolean).join('\n') }).catch(() => {});
  const [extra, setExtra] = useState<PlaceDetails | null>(null);
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    getPlaceDetails(place.id).then((d) => { if (alive) setExtra(d); });
    return () => {
      alive = false;
    };
  }, [place.id]);
  const { photos, openingHours } = extra ?? EMPTY_DETAILS;
  const credit = place.foodPhoto && place.foodPhoto.url !== failedPhoto ? place.foodPhoto.credit : null;

  const hero = (
    <View>
      <FoodImage place={place} size="large" labeled steam steamActive={active} onPhotoError={() => setFailedPhoto(place.foodPhoto?.url ?? null)} style={sheet ? styles.heroSheet : styles.hero} />
      <View style={[styles.stamp, sheet ? styles.stampSheet : styles.stampScreen]} pointerEvents="none"><Stamp on={isVisited} size={sheet ? 78 : 96} /></View>
    </View>
  );

  return (
    <View>
      {hero}
      <View style={[styles.body, sheet ? styles.bodySheet : [styles.bodyScreen, { backgroundColor: t.bg }]]}>
        {credit ? <Text style={[styles.credit, { color: t.sub }]}>{credit}</Text> : null}
        {sheet ? null : <PlaceHeader place={place} distance={me ? formatDistance(distanceMeters(me, place)) : null} />}

        <View style={styles.actions}>
          <IconAction icon={isSaved ? 'save' : 'save_off'} title="저장" label={isSaved ? '저장 취소' : '저장'} on={isSaved} onPress={() => toggle('saved', place.id)} />
          <IconAction icon={isVisited ? 'visited' : 'visited_off'} title="가봤어요" label={isVisited ? '가봤어요 취소' : '가봤어요'} on={isVisited} onPress={() => toggle('visited', place.id)} />
          <IconAction icon="phone" title="전화" label={place.phone ? `전화 ${place.phone}` : '전화번호 없음'} disabled={!place.phone} onPress={() => place.phone && open(`tel:${place.phone}`)} />
          <IconAction icon="share" title="공유" label="공유" onPress={share} />
        </View>
        <Pressable onPress={() => openDirections(place)} accessibilityRole="button" accessibilityLabel={`${place.name} 길찾기`}
          style={[styles.go, cardShadow(t, 4), { backgroundColor: t.brand }]}>
          <Icon name="directions" size={22} color={t.onBrand} accent={t.plate} />
          <Text style={[styles.goText, { color: t.onBrand }]}>길찾기</Text>
        </Pressable>

        <Section title="가게 정보">
          <View style={[styles.card, cardShadow(t), { backgroundColor: t.card }]}>
            <InfoRow icon="food" text={place.category?.replace(/ > /g, ' › ')} />
            <InfoRow icon="pin" text={place.address} />
            <InfoRow icon="phone" text={place.phone} onPress={() => open(`tel:${place.phone}`)} />
            <InfoRow icon="clock" text={openingHours?.join('\n')} />
            <InfoRow icon="external" text={kakaoUrl ? (openingHours ? '메뉴와 리뷰는 카카오맵에서 보기' : '영업시간과 메뉴는 카카오맵에서 보기') : null} onPress={() => open(kakaoUrl!)} />
          </View>
        </Section>

        {adOn ? <DetailAdSlot /> : null}

        <Section title="나온 방송">
          {place.appearances.map((a, i) => {
            const sub = appearanceLine(a);
            return (
              <Pressable key={`${a.programId}-${a.episodeNo}-${i}`} disabled={!a.videoId} onPress={() => a.videoId && open(videoUrl(a.videoId))}
                accessibilityRole={a.videoId ? 'link' : 'text'} accessibilityLabel={[appearanceTitle(a), sub, a.videoId ? '영상 보기' : null].filter(Boolean).join(', ')}
                style={[styles.episode, cardShadow(t), { backgroundColor: t.card }]}>
                <View style={[styles.plate, { backgroundColor: t.plate }]}><ProgramIcon programId={a.programId} size={30} /></View>
                <View style={styles.epText}>
                  <Text style={[styles.epTitle, { color: t.text }]}>{appearanceTitle(a)}</Text>
                  {sub ? <Text style={[styles.sub, { color: t.sub }]} numberOfLines={2}>{sub}</Text> : null}
                </View>
                {a.videoId ? <Icon name="play" size={28} /> : null}
              </Pressable>
            );
          })}
        </Section>

        {!extra || photos.length ? (
          <Section title="가게 사진">{extra ? <PhotoStrip photos={photos} /> : <PhotoSkeleton />}</Section>
        ) : null}

        <Section title="댓글">
          <Text style={[styles.comment, { color: t.sub, backgroundColor: t.soft }]}>다녀온 후기를 남길 수 있게 준비하고 있어요</Text>
        </Section>
      </View>
    </View>
  );
}

/** 방송 배지 + 가게 이름 + 지역·메뉴·거리. compact 는 지도 시트의 머리(이름 한 줄) */
export function PlaceHeader({ place, distance, compact = false }: { place: Place; distance: string | null; compact?: boolean }) {
  const t = useTheme();
  return (
    <View style={styles.header}>
      <BroadcastPill place={place} />
      <Text accessibilityRole="header" style={[compact ? styles.nameSheet : styles.name, { color: t.text }]} numberOfLines={compact ? 1 : 3}>{place.name}</Text>
      <View style={styles.metaRow}>
        <Text style={[styles.sub, styles.metaText, { color: t.sub }]} numberOfLines={compact ? 1 : 2}>{placeLine(place)}</Text>
        {distance ? <Text style={[styles.sub, styles.dist, { color: t.text }]}>{distance}</Text> : null}
      </View>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.h2, { color: t.text }]}>{title}</Text>
      {children}
    </View>
  );
}

function InfoRow({ icon, text, onPress }: { icon: IconName; text: string | null | undefined; onPress?: () => void }) {
  const t = useTheme();
  if (!text) return null;
  const body = (
    <>
      <Icon name={icon} size={22} />
      <Text style={[styles.infoText, { color: onPress ? t.accent : t.text, fontWeight: onPress ? '700' : '400' }]}>{text}</Text>
    </>
  );
  return onPress
    ? <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={text} style={styles.infoRow}>{body}</Pressable>
    : <View style={styles.infoRow}>{body}</View>;
}

const styles = StyleSheet.create({
  hero: { height: 300, paddingBottom: 28 },
  heroSheet: { height: 124, borderRadius: radius.card },
  stamp: { position: 'absolute' },
  stampScreen: { right: 20, bottom: 40 },
  stampSheet: { right: 14, top: 23 },
  body: { gap: 14 },
  // 둥근 본문이 대표 이미지 위로 겹친다
  bodyScreen: { marginTop: -28, borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingHorizontal: GUTTER, paddingTop: 24 },
  bodySheet: { paddingTop: 12 },
  credit: { fontSize: font.tiny + 1 },
  header: { gap: 5, alignItems: 'flex-start' },
  name: { ...display, fontSize: 31, lineHeight: 38 },
  nameSheet: { ...display, fontSize: 25, lineHeight: 31 },
  metaRow: { flexDirection: 'row', alignSelf: 'stretch', gap: 8 },
  metaText: { flexShrink: 1 },
  sub: { fontSize: font.small, lineHeight: 19 },
  dist: { fontWeight: '800' },
  actions: { flexDirection: 'row', gap: 8 },
  go: { height: 52, borderRadius: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  goText: { fontSize: 16, fontWeight: '800', letterSpacing: tight.body },
  section: { gap: 11, marginTop: 14 },
  h2: { ...display, fontSize: 21 },
  card: { borderRadius: radius.card, paddingHorizontal: 16, paddingVertical: 6 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, minHeight: 44, paddingVertical: 11 },
  infoText: { flex: 1, fontSize: 14, lineHeight: 22 },
  episode: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radius.card },
  plate: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  epText: { flex: 1, gap: 2 },
  epTitle: { fontSize: font.body, fontWeight: '800', letterSpacing: tight.body },
  comment: { fontSize: font.small, borderRadius: radius.button, padding: 16, overflow: 'hidden' },
});
