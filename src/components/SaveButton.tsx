import { Animated, Pressable, StyleSheet } from 'react-native';

import type { Place } from '../api/places';
import { usePop } from '../lib/motion';
import { useSavedStore } from '../store/saved';
import { useTheme } from '../theme';
import { Icon } from './Icon';

/** 가고 싶은 곳에 저장 — 누르면 책갈피가 튀며 채워진다(꺼짐은 속이 빈 모양) */
export function SaveButton({ place }: { place: Place }) {
  const t = useTheme();
  const on = useSavedStore((s) => s.saved.includes(place.id));
  const toggle = useSavedStore((s) => s.toggle);
  const pop = usePop(on);
  return (
    <Pressable onPress={() => toggle('saved', place.id)} hitSlop={4} accessibilityRole="button" accessibilityState={{ selected: on }}
      accessibilityLabel={`${place.name} ${on ? '저장 취소' : '저장'}`} style={styles.btn}>
      <Animated.View style={pop}><Icon name={on ? 'save' : 'save_off'} size={25} color={on ? t.brand : t.icon} accent={t.card} /></Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({ btn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' } });
