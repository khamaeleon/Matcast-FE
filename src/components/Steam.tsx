import { Animated, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { steamSvg, STEAM_COUNT } from '../art/food';
import { useReduceMotion, useSteam } from '../lib/motion';

/** 뜨거운 음식 그림 위로 오르는 김. 그림과 같은 칸에 겹쳐 둔다. active=false(안 보이는 동안)면 멈춘다. color 는 밝은 바탕에 놓을 때 */
export function Steam({ active, color }: { active: boolean; color?: string }) {
  const reduce = useReduceMotion(); // 켜 둔 채 설정을 바꾸면 새로 그린다(올라가다 만 자리에 멈추지 않게)
  const plumes = useSteam(active, STEAM_COUNT);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {plumes.map((style, i) => (
        <Animated.View key={`${i}${reduce}`} style={[StyleSheet.absoluteFill, style]}><SvgXml xml={steamSvg(i, color)} width="100%" height="100%" /></Animated.View>
      ))}
    </View>
  );
}
