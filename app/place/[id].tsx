import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProgramBadges } from '../../src/components/ProgramBadges';
import { WinBadge } from '../../src/components/WinBadge';
import { distanceMeters, formatDistance } from '../../src/lib/geo';
import { openDirections, videoUrl } from '../../src/lib/links';
import { useLocationStore } from '../../src/store/location';
import { usePlacesStore } from '../../src/store/places';
import { useSavedStore } from '../../src/store/saved';
import { font, radius, useTheme } from '../../src/theme';

/** 가게 상세: 뱃지, 주소·거리, 길찾기·전화·공유, 저장·가봤어요, 나온 방송, 댓글(준비 중) */
export default function PlaceScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const place = usePlacesStore((s) => s.places.find((p) => String(p.id) === id));
  const me = useLocationStore((s) => s.me);
  const { saved, visited, toggle } = useSavedStore();

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!place) {
    return (
      <View style={[styles.missing, { backgroundColor: t.bg }]}>
        <Text style={{ color: t.sub, fontSize: font.body }}>가게를 찾을 수 없어요</Text>
        <Pressable onPress={back} style={[styles.btn, { borderColor: t.line }]}><Text style={{ color: t.text, fontWeight: '700' }}>돌아가기</Text></Pressable>
      </View>
    );
  }

  const isSaved = saved.includes(place.id);
  const isVisited = visited.includes(place.id);
  const dist = me ? formatDistance(distanceMeters(me, place)) : null;
  const share = () =>
    Share.share({ message: [place.name, place.address, place.kakaoPlaceId ? `https://place.map.kakao.com/${place.kakaoPlaceId}` : null].filter(Boolean).join('\n') });

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.topBar}>
          <Pressable onPress={back} style={[styles.round, { backgroundColor: t.soft }]} accessibilityLabel="뒤로">
            <Ionicons name="chevron-back" size={22} color={t.text} />
          </Pressable>
        </View>

        <View style={{ gap: 6 }}>
          <View style={styles.badges}>
            <ProgramBadges programs={place.programs} />
            {place.appearances.some((a) => a.rank === 1) ? <WinBadge /> : null}
          </View>
          <Text accessibilityRole="header" style={[styles.name, { color: t.text }]}>{place.name}</Text>
          <Text style={[styles.sub, { color: t.sub }]}>{[place.address, dist].filter(Boolean).join(' · ')}</Text>
        </View>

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
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, gap: 16 },
  topBar: { flexDirection: 'row' },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  badges: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  name: { fontSize: 24, fontWeight: '900' },
  sub: { fontSize: font.small },
  actions: { flexDirection: 'row', gap: 8 },
  btn: { flex: 1, minHeight: 50, borderRadius: radius.button, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  primary: { borderWidth: 0 },
  btnText: { fontSize: 14, fontWeight: '700' },
  h2: { fontSize: font.h2, fontWeight: '700' },
  episode: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderWidth: 1, borderRadius: radius.button },
  thumb: { width: 88, height: 50, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  epTitle: { fontSize: 14, fontWeight: '700' },
  commentHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  commentBox: { borderRadius: radius.button, padding: 16 },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
});
