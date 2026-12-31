import { useMemo, useState } from 'react';
import { FlatList, Image, Linking, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import type { PlacePhoto } from '../api/details';
import type { Place } from '../api/places';
import { heroSlides } from '../lib/foodPhoto';
import { font, GUTTER, radius, useTheme } from '../theme';
import { FoodImage } from './FoodImage';

/** 시트에서 사진 한 장의 폭 — 다음 사진이 오른쪽에 보여 넘길 수 있다는 걸 안다 */
const SHEET_PHOTO = 220;
const GAP = 10;

type Props = {
  place: Place;
  /** 구글 가게 사진. 아직 받는 중이면 null */
  photos: PlacePhoto[] | null;
  /** 지도 시트 안(제목 아래, 낮게)이면 true, 상세 화면(맨 위, 화면 폭 가득)이면 false */
  sheet: boolean;
  active: boolean;
};

/**
 * 가게 상세의 대표 자리: 등록한 음식 사진 → 구글 가게 사진을 옆으로 넘겨 본다. 사진이 하나도 없는 가게만 음식 그림.
 * 받는 동안은 빈칸을 둔다(그림이 떴다가 사진으로 바뀌면 깜빡여 보인다). 약관대로 사진마다 출처를 붙인다.
 */
export function PlaceHero({ place, photos, sheet, active }: Props) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const [failed, setFailed] = useState<string[]>([]);
  const slides = useMemo(() => heroSlides(place, photos ?? [], failed), [place, photos, failed]);
  const box = sheet ? styles.sheet : styles.screen;

  if (!slides.length) {
    return photos
      ? <FoodImage place={place} size="large" labeled steam steamActive={active} style={[box, sheet ? null : styles.screenArt]} />
      : <View accessible accessibilityRole="progressbar" accessibilityLabel="가게 사진을 불러오는 중" style={[box, { backgroundColor: t.soft }]} />;
  }
  // 한 장뿐이면 시트에서도 폭을 채운다
  const w = !sheet ? width : slides.length === 1 && photos ? width - GUTTER * 2 : SHEET_PHOTO;
  const gap = sheet ? GAP : 0;
  return (
    <FlatList
      data={slides}
      horizontal
      keyExtractor={(s) => s.uri}
      showsHorizontalScrollIndicator={false}
      snapToInterval={w + gap}
      decelerationRate="fast"
      // 구글 사진은 한 장마다 요청·비용이 든다 — 넘겨 볼 때 그 근처만 부른다
      initialNumToRender={2}
      maxToRenderPerBatch={2}
      windowSize={3}
      getItemLayout={(_d, i) => ({ length: w + gap, offset: (w + gap) * i, index: i })}
      style={sheet ? styles.bleed : null}
      contentContainerStyle={sheet ? styles.row : null}
      renderItem={({ item: s, index }) => (
        <View style={[box, { width: w, marginRight: index === slides.length - 1 ? 0 : gap, backgroundColor: t.soft }]}>
          <Image source={{ uri: s.uri }} onError={() => setFailed((f) => [...f, s.uri])} resizeMode="cover" style={StyleSheet.absoluteFill}
            accessible accessibilityRole="image" accessibilityLabel={`${place.name} 사진 ${slides.length}장 중 ${index + 1}번째`} />
          {s.credit ? (
            <View style={[styles.tag, styles.credit, sheet ? null : styles.creditScreen]}>
              <Shade />
              <Text numberOfLines={1} onPress={s.link ? () => Linking.openURL(s.link!).catch(() => {}) : undefined}
                accessibilityRole={s.link ? 'link' : undefined} style={[styles.tagText, { color: t.onCover }]}>{s.credit}</Text>
            </View>
          ) : null}
          {!sheet && slides.length > 1 ? (
            <View style={[styles.tag, styles.count]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Shade />
              <Text style={[styles.tagText, { color: t.onCover }]}>{index + 1} / {slides.length}</Text>
            </View>
          ) : null}
        </View>
      )}
    />
  );
}

/** 밝은 사진 위에서도 글자가 읽히게 뒤에 까는 어두운 바탕 */
function Shade() {
  const t = useTheme();
  return <View style={[StyleSheet.absoluteFill, { backgroundColor: t.dim, opacity: 0.6 }]} />;
}

const styles = StyleSheet.create({
  // 절반 높이의 시트에서 길찾기 버튼까지 보이는 높이
  sheet: { height: 124, borderRadius: radius.card, overflow: 'hidden' },
  screen: { height: 300, overflow: 'hidden' },
  screenArt: { paddingBottom: 28 },
  // 넘기는 사진이 시트 끝까지 보이게
  bleed: { marginHorizontal: -GUTTER },
  row: { paddingHorizontal: GUTTER },
  tag: { position: 'absolute', borderRadius: 10, overflow: 'hidden' },
  tagText: { fontSize: font.tiny, paddingHorizontal: 8, paddingVertical: 3 },
  credit: { left: 8, bottom: 8, maxWidth: '85%' },
  // 둥근 본문이 아래 28 만큼 겹친다
  creditScreen: { left: GUTTER, bottom: 28 + 10, maxWidth: '65%' },
  count: { right: GUTTER, top: 24 },
});
