import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState, type ComponentProps } from 'react';
import { Linking, Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { EMPTY_DETAILS, getPlaceDetails, type PlaceDetails } from '../api/details';
import type { Place } from '../api/places';
import { distanceMeters, formatDistance } from '../lib/geo';
import { categoryLabel, episodeLabel, kakaoPlaceUrl, openDirections, videoUrl, winnerPrograms } from '../lib/links';
import { useLocationStore } from '../store/location';
import { useSavedStore } from '../store/saved';
import { font, radius, tight, useTheme } from '../theme';
import { IconAction } from './IconAction';
import { PhotoSkeleton } from './Skeleton';
import { PhotoStrip } from './PhotoStrip';
import { ProgramBadges } from './ProgramBadges';
import { WinBadge } from './WinBadge';

/**
 * 가게 상세 내용 — 가게 상세 화면과 지도 탭의 펼친 시트가 같이 쓴다.
 * showHeader=false 면 이름 영역을 빼고 그린다(지도 시트는 이름을 시트 손잡이에 둔다).
 */
export function PlaceDetail({ place, showHeader = true }: { place: Place; showHeader?: boolean }) {
  const t = useTheme();
  const me = useLocationStore((s) => s.me);
  const { saved, visited, toggle } = useSavedStore();
  const isSaved = saved.includes(place.id);
  const isVisited = visited.includes(place.id);
  const dist = me ? formatDistance(distanceMeters(me, place)) : null;
  const kakaoUrl = kakaoPlaceUrl(place);
  const share = () => Share.share({ message: [place.name, place.address, kakaoUrl].filter(Boolean).join('\n') });
  const [extra, setExtra] = useState<PlaceDetails>(EMPTY_DETAILS);
  const [detailsId, setDetailsId] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    setExtra(EMPTY_DETAILS);
    setDetailsId(null);
    getPlaceDetails(place.id).then((d) => { if (alive) { setExtra(d); setDetailsId(place.id); } });
    return () => {
      alive = false;
    };
  }, [place.id]);

  return (
    <View style={styles.wrap}>
      {showHeader ? <PlaceHeader place={place} distance={dist} /> : null}

      <View style={styles.icons}>
        {/* 길찾기는 메인색 큰 버튼, 나머지는 원형 아이콘 */}
        <Pressable onPress={() => openDirections(place)} accessibilityRole="button" accessibilityLabel={`${place.name} 길찾기`}
          style={[styles.go, { backgroundColor: t.brand }]}>
          <Ionicons name="navigate" size={18} color={t.onBrand} />
          <Text style={[styles.goText, { color: t.onBrand }]}>길찾기</Text>
        </Pressable>
        <IconAction icon="call-outline" label={place.phone ? `전화 ${place.phone}` : '전화번호 없음'} disabled={!place.phone}
          onPress={() => place.phone && Linking.openURL(`tel:${place.phone}`)} />
        <IconAction icon="share-social-outline" label="공유" onPress={share} />
        <IconAction icon={isSaved ? 'bookmark' : 'bookmark-outline'} label={isSaved ? '가고 싶어요 취소' : '가고 싶어요'}
          active={isSaved} onPress={() => toggle('saved', place.id)} />
        <IconAction icon={isVisited ? 'checkmark-circle' : 'checkmark-circle-outline'} label={isVisited ? '가봤어요 취소' : '가봤어요'}
          active={isVisited} activeColor={t.info} onPress={() => toggle('visited', place.id)} />
      </View>

      {detailsId !== place.id ? <PhotoSkeleton /> : <PhotoStrip photos={extra.photos} />}

      <Text style={[styles.h2, { color: t.text }]}>가게 정보</Text>
      <View style={[styles.info, { borderColor: t.line }]}>
        <InfoRow icon="restaurant-outline" text={place.category?.replace(/ > /g, ' › ') ?? null} />
        <InfoRow icon="location-outline" text={place.address} />
        <InfoRow icon="call-outline" text={place.phone} onPress={place.phone ? () => Linking.openURL(`tel:${place.phone}`) : undefined} />
        {extra.openingHours ? (
          <View style={[styles.infoRow, { alignItems: 'flex-start', paddingVertical: 10 }]}>
            <Ionicons name="time-outline" size={18} color={t.sub} />
            <Text style={[styles.infoText, { color: t.text, lineHeight: 21 }]}>{extra.openingHours.join('\n')}</Text>
          </View>
        ) : null}
        {kakaoUrl ? (
          <Pressable onPress={() => Linking.openURL(kakaoUrl)} style={styles.infoRow} accessibilityRole="link">
            <Ionicons name="open-outline" size={18} color={t.sub} />
            <Text style={[styles.infoText, { color: t.accent, fontWeight: '700' }]}>{extra.openingHours ? '메뉴·리뷰는 카카오맵에서 보기' : '영업시간·메뉴는 카카오맵에서 보기'}</Text>
          </Pressable>
        ) : null}
      </View>

      <Text style={[styles.h2, { color: t.text }]}>나온 방송</Text>
      {place.appearances.map((a) => (
        <Pressable key={`${a.programId}-${a.episodeNo}`} disabled={!a.videoId}
          onPress={() => a.videoId && Linking.openURL(videoUrl(a.videoId))}
          style={[styles.episode, { borderColor: t.line }]} accessibilityRole={a.videoId ? 'link' : 'text'}>
          <View style={[styles.thumb, { backgroundColor: a.videoId ? t.text : t.soft }]}>
            <Ionicons name={a.videoId ? 'play' : 'tv-outline'} size={20} color={a.videoId ? t.bg : t.sub} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.epTitle, { color: t.text }]}>{a.programName} · {episodeLabel(a)}</Text>
            <Text style={[styles.sub, { color: t.sub }]}>{[a.rank === 1 ? '1등' : null, a.menu].filter(Boolean).join(' · ') || (a.videoId ? '영상 보기' : '')}</Text>
          </View>
        </Pressable>
      ))}

      <View style={styles.commentHead}>
        <Text style={[styles.h2, { color: t.text }]}>댓글</Text>
        <Text style={[styles.sub, { color: t.sub }]}>준비 중</Text>
      </View>
      <View style={[styles.commentBox, { backgroundColor: t.soft }]}>
        <Text style={{ color: t.sub, fontSize: font.small }}>다녀온 후기를 남길 수 있게 준비하고 있어요</Text>
      </View>
    </View>
  );
}

/** 뱃지 + 가게 이름 + 업종·거리 + 주소 (상세 화면 머리, 지도 시트 손잡이 — 접힌 시트는 여기까지 보인다) */
export function PlaceHeader({ place, distance, compact }: { place: Place; distance: string | null; compact?: boolean }) {
  const t = useTheme();
  const won = place.appearances.some((a) => a.rank === 1);
  if (compact) {
    // 지도 시트용 두 줄: [이름 작은뱃지] / [업종 · 거리 ........ 주소]
    const meta = [categoryLabel(place.category), distance].filter(Boolean).join(' · ');
    return (
      <View style={{ gap: 4 }}>
        <View style={styles.nameRow}>
          <Text accessibilityRole="header" style={[styles.nameSmall, { color: t.text }]} numberOfLines={1}>{place.name}</Text>
          <ProgramBadges programs={place.programs} small winners={winnerPrograms(place)} />
        </View>
        <View style={styles.metaRow}>
          {meta ? <Text style={[styles.sub, { color: t.sub }]} numberOfLines={1}>{meta}</Text> : null}
          {place.address ? (
            <Text style={[styles.sub, styles.addrRight, { color: t.sub }]} numberOfLines={1}>{place.address}</Text>
          ) : null}
        </View>
      </View>
    );
  }
  return (
    <View style={{ gap: 6 }}>
      <View style={styles.badges}>
        <ProgramBadges programs={place.programs} />
        {won ? <WinBadge /> : null}
      </View>
      <Text accessibilityRole="header" style={[styles.name, { color: t.text }]} numberOfLines={1}>{place.name}</Text>
      {categoryLabel(place.category) || distance ? (
        <Text style={[styles.sub, { color: t.sub }]} numberOfLines={1}>
          {[categoryLabel(place.category), distance].filter(Boolean).join(' · ')}
        </Text>
      ) : null}
      {place.address ? (
        <View style={styles.addr}>
          <Ionicons name="location-outline" size={14} color={t.sub} />
          <Text style={[styles.sub, { color: t.sub, flex: 1 }]} numberOfLines={1}>{place.address}</Text>
        </View>
      ) : null}
    </View>
  );
}

function InfoRow({ icon, text, onPress }: { icon: ComponentProps<typeof Ionicons>['name']; text: string | null | undefined; onPress?: () => void }) {
  const t = useTheme();
  if (!text) return null;
  const body = (
    <>
      <Ionicons name={icon} size={18} color={t.sub} />
      <Text style={[styles.infoText, { color: onPress ? t.accent : t.text }]}>{text}</Text>
    </>
  );
  return onPress ? <Pressable onPress={onPress} style={styles.infoRow}>{body}</Pressable> : <View style={styles.infoRow}>{body}</View>;
}

const styles = StyleSheet.create({
  wrap: { gap: 16 },
  badges: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  name: { fontSize: font.title, fontWeight: '900', letterSpacing: tight.title },
  sub: { fontSize: font.small },
  icons: { flexDirection: 'row', gap: 10 },
  addr: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  nameSmall: { flexShrink: 1, fontSize: 23, fontWeight: '900', letterSpacing: tight.title },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  addrRight: { flex: 1, textAlign: 'right' },
  h2: { fontSize: font.h2, fontWeight: '900', letterSpacing: tight.h2 },
  go: { flex: 1, height: 44, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  goText: { fontSize: font.body, fontWeight: '800', letterSpacing: tight.body },
  info: { borderWidth: 1.5, borderRadius: radius.card, paddingHorizontal: 16, paddingVertical: 6 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  infoText: { flex: 1, fontSize: 14 },
  episode: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderWidth: 1.5, borderRadius: radius.card },
  thumb: { width: 88, height: 50, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  epTitle: { fontSize: 14, fontWeight: '700' },
  commentHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  commentBox: { borderRadius: radius.button, padding: 16 },
});
