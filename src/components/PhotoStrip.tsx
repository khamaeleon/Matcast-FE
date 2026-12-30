import { useState } from 'react';
import { Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { photoSrc, type PlacePhoto } from '../api/details';
import { font, GUTTER, radius, useTheme } from '../theme';

/** 가게 사진(Google) 가로 목록 — 약관대로 사진마다 촬영자 출처를 붙인다. 화면 끝까지 넘어가고, 못 불러온 사진은 뺀다 */
export function PhotoStrip({ photos }: { photos: PlacePhoto[] }) {
  const t = useTheme();
  const [failed, setFailed] = useState<string[]>([]);
  const shown = photos.filter((p) => !failed.includes(p.url));
  if (!shown.length) return <Text style={[styles.empty, { color: t.sub }]}>사진을 불러오지 못했어요</Text>;
  return (
    <View style={styles.wrap}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.row}>
        {shown.map((p, i) => {
          const by = p.attributions[0];
          return (
            <View key={p.url} style={styles.item}>
              <Image source={{ uri: photoSrc(p.url) }} onError={() => setFailed((f) => [...f, p.url])}
                style={[styles.photo, { backgroundColor: t.soft }]} accessibilityLabel={`가게 사진 ${i + 1}`} />
              {by ? (
                <Text numberOfLines={1} onPress={by.uri ? () => Linking.openURL(by.uri!).catch(() => {}) : undefined}
                  accessibilityRole={by.uri ? 'link' : undefined} style={[styles.credit, { color: t.sub }]}>
                  사진: {by.name}
                </Text>
              ) : null}
            </View>
          );
        })}
      </ScrollView>
      <Text style={[styles.credit, { color: t.sub }]}>사진 제공: Google</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  bleed: { marginHorizontal: -GUTTER },
  row: { gap: 10, paddingHorizontal: GUTTER },
  item: { width: 220, gap: 5 },
  photo: { width: 220, height: 160, borderRadius: radius.tile },
  credit: { fontSize: font.tiny + 1 },
  empty: { fontSize: font.small },
});
