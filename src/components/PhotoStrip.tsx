import { Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { photoSrc, type PlacePhoto } from '../api/details';
import { font, radius, useTheme } from '../theme';

/** 가게 사진 가로 목록 — Google 약관대로 사진마다 촬영자 출처를 붙인다 */
export function PhotoStrip({ photos }: { photos: PlacePhoto[] }) {
  const t = useTheme();
  if (!photos.length) return null;
  return (
    <View style={{ gap: 6 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {photos.map((p) => (
          <View key={p.url} style={{ gap: 4, width: 240 }}>
            <Image source={{ uri: photoSrc(p.url) }} style={[styles.photo, { backgroundColor: t.soft }]} accessibilityLabel="가게 사진" />
            {p.attributions[0] ? (
              <Text
                numberOfLines={1}
                onPress={p.attributions[0].uri ? () => Linking.openURL(p.attributions[0].uri!) : undefined}
                style={[styles.credit, { color: t.sub }]}
              >
                사진: {p.attributions[0].name}
              </Text>
            ) : null}
          </View>
        ))}
      </ScrollView>
      <Text style={[styles.credit, { color: t.sub }]}>사진 제공: Google</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: 10 },
  photo: { width: 240, height: 170, borderRadius: radius.button },
  credit: { fontSize: font.tiny },
});
