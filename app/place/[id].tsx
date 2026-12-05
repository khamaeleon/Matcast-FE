import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PlaceDetail } from '../../src/components/PlaceDetail';
import { usePlacesStore } from '../../src/store/places';
import { font, useTheme } from '../../src/theme';

/** 가게 상세 화면 (내용은 PlaceDetail — 지도 탭의 펼친 시트와 같다) */
export default function PlaceScreen() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const place = usePlacesStore((s) => s.places.find((p) => String(p.id) === id));
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }]}>
        <Pressable onPress={back} style={[styles.round, { backgroundColor: t.soft }]} accessibilityLabel="뒤로">
          <Ionicons name="chevron-back" size={22} color={t.text} />
        </Pressable>
        {place ? <PlaceDetail place={place} /> : (
          <Text style={{ color: t.sub, fontSize: font.body, paddingVertical: 40, textAlign: 'center' }}>가게를 찾을 수 없어요</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, gap: 16 },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
