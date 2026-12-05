import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { Appearance, Place } from '../api/places';
import { openDirections, videoUrl } from '../lib/links';
import { useTheme } from '../theme';
import { ProgramBadges } from './ProgramBadges';

type Props = { place: Place; distance: string | null; onClose: () => void; bottomInset: number };

const appearanceLine = (a: Appearance) =>
  [`${a.programName} EP.${a.episodeNo}`, a.region, a.rank === 1 ? '1등' : a.rank ? `${a.rank}등` : null, a.menu]
    .filter(Boolean)
    .join(' · ');

export function PlaceCard({ place, distance, onClose, bottomInset }: Props) {
  const t = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: t.card, paddingBottom: 16 + bottomInset }]}>
      <View style={styles.head}>
        <View style={{ flex: 1, gap: 6 }}>
          <ProgramBadges programs={place.programs} />
          <Text style={[styles.name, { color: t.text }]} numberOfLines={1}>{place.name}</Text>
          {place.address ? <Text style={[styles.sub, { color: t.sub }]} numberOfLines={1}>{place.address}</Text> : null}
          {distance ? <Text style={[styles.sub, { color: t.sub }]}>내 위치에서 {distance}</Text> : null}
        </View>
        <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="닫기">
          <Ionicons name="close" size={22} color={t.sub} />
        </Pressable>
      </View>

      <ScrollView style={{ maxHeight: 150 }} contentContainerStyle={{ gap: 8 }}>
        {place.appearances.map((a) => (
          <View key={`${a.programId}-${a.episodeNo}`} style={[styles.appearance, { borderColor: t.line }]}>
            <Text style={[styles.appText, { color: t.text }]} numberOfLines={2}>{appearanceLine(a)}</Text>
            <Pressable onPress={() => Linking.openURL(videoUrl(a.videoId))} style={styles.videoBtn} accessibilityLabel="영상 보기">
              <Ionicons name="logo-youtube" size={18} color="#FF0000" />
              <Text style={[styles.videoText, { color: t.text }]}>영상</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>

      <View style={styles.actions}>
        <Link href={{ pathname: '/place/[id]', params: { id: String(place.id) } }} asChild>
          <Pressable style={[styles.secondary, { borderColor: t.line }]} accessibilityRole="link">
            <Text style={[styles.secondaryText, { color: t.text }]}>상세 보기</Text>
          </Pressable>
        </Link>
        <Pressable onPress={() => openDirections(place)} style={[styles.primary, { backgroundColor: t.accent }]}>
          <Ionicons name="navigate" size={18} color={t.onAccent} />
          <Text style={[styles.primaryText, { color: t.onAccent }]}>길찾기</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    paddingHorizontal: 18, paddingTop: 16, gap: 12, elevation: 12,
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: -2 },
  },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  name: { fontSize: 20, fontWeight: '800' },
  sub: { fontSize: 13 },
  appearance: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 12, padding: 10 },
  appText: { flex: 1, fontSize: 14 },
  videoBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  videoText: { fontSize: 13, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 8 },
  secondary: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 1, minHeight: 48 },
  secondaryText: { fontSize: 15, fontWeight: '700' },
  primary: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 14, minHeight: 48 },
  primaryText: { fontSize: 15, fontWeight: '700' },
});
