import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Linking, Pressable, Share, StyleSheet, Text, View } from 'react-native';

import type { Place } from '../api/places';
import { distanceMeters, formatDistance } from '../lib/geo';
import { categoryLabel, kakaoPlaceUrl, openDirections, videoUrl } from '../lib/links';
import { useLocationStore } from '../store/location';
import { useSavedStore } from '../store/saved';
import { font, radius, useTheme } from '../theme';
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

  return (
    <View style={styles.wrap}>
      {showHeader ? <PlaceHeader place={place} distance={dist} /> : null}

      <View style={styles.actions}>
        <Pressable onPress={() => openDirections(place)} style={[styles.btn, styles.primary, { backgroundColor: t.accent }]}>
          <Text style={[styles.btnText, { color: t.onAccent }]}>길찾기</Text>
        </Pressable>
        <Pressable disabled={!place.phone} onPress={() => place.phone && Linking.openURL(`tel:${place.phone}`)}
          style={[styles.btn, { borderColor: t.line, opacity: place.phone ? 1 : 0.4 }]} accessibilityLabel={place.phone ? `전화 ${place.phone}` : '전화번호 없음'}>
          <Text style={[styles.btnText, { color: t.text }]}>전화</Text>
        </Pressable>
        <Pressable onPress={share} style={[styles.btn, { borderColor: t.line }]}>
          <Text style={[styles.btnText, { color: t.text }]}>공유</Text>
        </Pressable>
      </View>

      <View style={styles.actions}>
        <Pressable onPress={() => toggle('saved', place.id)} accessibilityState={{ selected: isSaved }}
          style={[styles.btn, { borderColor: isSaved ? t.accent : t.line, backgroundColor: isSaved ? t.accentSoft : 'transparent' }]}>
          <Ionicons name={isSaved ? 'bookmark' : 'bookmark-outline'} size={18} color={isSaved ? t.accent : t.text} />
          <Text style={[styles.btnText, { color: t.text }]}>가고 싶어요</Text>
        </Pressable>
        <Pressable onPress={() => toggle('visited', place.id)} accessibilityState={{ selected: isVisited }}
          style={[styles.btn, { borderColor: isVisited ? t.info : t.line, backgroundColor: isVisited ? t.infoSoft : 'transparent' }]}>
          <Ionicons name={isVisited ? 'checkmark-circle' : 'checkmark-circle-outline'} size={18} color={isVisited ? t.info : t.text} />
          <Text style={[styles.btnText, { color: t.text }]}>가봤어요</Text>
        </Pressable>
      </View>

      <Text style={[styles.h2, { color: t.text }]}>가게 정보</Text>
      <View style={[styles.info, { borderColor: t.line }]}>
        <InfoRow icon="restaurant-outline" text={place.category?.replace(/ > /g, ' › ') ?? null} />
        <InfoRow icon="location-outline" text={place.address} />
        <InfoRow icon="call-outline" text={place.phone} onPress={place.phone ? () => Linking.openURL(`tel:${place.phone}`) : undefined} />
        {kakaoUrl ? (
          <Pressable onPress={() => Linking.openURL(kakaoUrl)} style={styles.infoRow} accessibilityRole="link">
            <Ionicons name="time-outline" size={18} color={t.sub} />
            <Text style={[styles.infoText, { color: t.accent, fontWeight: '700' }]}>영업시간·메뉴·사진은 카카오맵에서 보기</Text>
          </Pressable>
        ) : null}
      </View>

      <Text style={[styles.h2, { color: t.text }]}>나온 방송</Text>
      {place.appearances.map((a) => (
        <Pressable key={`${a.programId}-${a.episodeNo}`} onPress={() => Linking.openURL(videoUrl(a.videoId))}
          style={[styles.episode, { borderColor: t.line }]} accessibilityRole="link">
          <View style={[styles.thumb, { backgroundColor: t.text }]}>
            <Ionicons name="play" size={20} color={t.bg} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.epTitle, { color: t.text }]}>{a.programName} EP.{a.episodeNo} · {a.region}</Text>
            <Text style={[styles.sub, { color: t.sub }]}>{[a.rank === 1 ? '1등' : null, a.menu].filter(Boolean).join(' · ') || '영상 보기'}</Text>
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

/** 뱃지 + 가게 이름 + 업종·거리 (상세 화면 머리, 지도 시트 손잡이) */
export function PlaceHeader({ place, distance }: { place: Place; distance: string | null }) {
  const t = useTheme();
  const won = place.appearances.some((a) => a.rank === 1);
  return (
    <View style={{ gap: 6 }}>
      <View style={styles.badges}>
        <ProgramBadges programs={place.programs} />
        {won ? <WinBadge /> : null}
      </View>
      <Text accessibilityRole="header" style={[styles.name, { color: t.text }]} numberOfLines={1}>{place.name}</Text>
      <Text style={[styles.sub, { color: t.sub }]} numberOfLines={1}>
        {[categoryLabel(place.category), distance, place.address].filter(Boolean).join(' · ')}
      </Text>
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
  name: { fontSize: 24, fontWeight: '900' },
  sub: { fontSize: font.small },
  actions: { flexDirection: 'row', gap: 8 },
  btn: { flex: 1, minHeight: 50, borderRadius: radius.button, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  primary: { borderWidth: 0 },
  btnText: { fontSize: 14, fontWeight: '700' },
  h2: { fontSize: font.h2, fontWeight: '700' },
  info: { borderWidth: 1, borderRadius: radius.button, paddingHorizontal: 14, paddingVertical: 4 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  infoText: { flex: 1, fontSize: 14 },
  episode: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderWidth: 1, borderRadius: radius.button },
  thumb: { width: 88, height: 50, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  epTitle: { fontSize: 14, fontWeight: '700' },
  commentHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  commentBox: { borderRadius: radius.button, padding: 16 },
});
