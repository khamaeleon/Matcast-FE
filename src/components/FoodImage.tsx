import { memo, useState } from 'react';
import { Animated, Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';

import type { Place } from '../api/places';
import { FOOD_LABEL, foodSvg, foodTile, isHot, type FoodKind } from '../art/food';
import { foodKind } from '../lib/foodKind';
import { foodPhotoUri } from '../lib/foodPhoto';
import { useDrop } from '../lib/motion';
import { useTheme } from '../theme';
import { Steam } from './Steam';

/** 음식 그림만 */
export const FoodArt = memo(function FoodArt({ kind }: { kind: FoodKind }) {
  return <SvgXml xml={foodSvg(kind)} width="100%" height="100%" />;
});

type Props = {
  place: Place;
  /** thumb = 목록·카드의 정사각형, large = 첫 카드·상세의 넓은 자리 */
  size: 'thumb' | 'large';
  /** 칸의 크기·모서리 */
  style: StyleProp<ViewStyle>;
  /** 스크린리더가 따로 읽는다(상세의 대표 이미지). 카드 안에서는 카드 이름만 읽히게 숨긴다 */
  labeled?: boolean;
  /** 켜지면 음식이 톡 내려앉는다(지도에서 고른 카드) */
  drop?: boolean;
  /** 뜨거운 음식 그림이면 김을 올린다(상세). 사진에는 넣지 않는다 */
  steam?: boolean;
  /** 안 보이는 동안 김을 멈춘다 */
  steamActive?: boolean;
  /** 사진을 불러오지 못해 그림으로 바뀌었을 때 */
  onPhotoError?: () => void;
};

/**
 * 가게의 음식: 어드민이 등록한 사진이 있으면 사진, 없거나 불러오지 못하면 우리 그림.
 * 접근성 이름도 '박가네 음식 사진' / '솥밥 그림' 으로 구분한다(그림을 가게 음식 사진으로 오해하지 않게).
 */
export function FoodImage({ place, size, style, labeled = false, drop = false, steam = false, steamActive = true, onPhotoError }: Props) {
  const t = useTheme();
  const uri = foodPhotoUri(place, size);
  // 실패한 주소를 기억한다 — 다른 가게로 바뀌거나 사진을 새로 등록하면 다시 시도
  const [failed, setFailed] = useState<string | null>(null);
  const dropStyle = useDrop(drop);
  const kind = foodKind(place);
  const photo = uri && uri !== failed ? uri : null;
  return (
    <View
      style={[styles.box, { backgroundColor: photo ? t.soft : t.tiles[foodTile(kind)] }, style]}
      {...(labeled
        ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: photo ? `${place.name} 음식 사진` : `${FOOD_LABEL[kind]} 그림` }
        : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const })}
    >
      {photo ? (
        <Image source={{ uri: photo }} onError={() => { setFailed(photo); onPhotoError?.(); }} resizeMode="cover" style={StyleSheet.absoluteFill} />
      ) : (
        <Animated.View style={[size === 'large' ? styles.artLarge : styles.art, dropStyle]}>
          <FoodArt kind={kind} />
          {steam && isHot(kind) ? <Steam active={steamActive} /> : null}
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  art: { width: '88%', aspectRatio: 1 },
  artLarge: { height: '94%', aspectRatio: 1 },
});
