import { Animated, Pressable, StyleSheet, Text } from 'react-native';

import { usePop } from '../lib/motion';
import { cardShadow, font, radius, tight, useTheme } from '../theme';
import { Icon, type IconName } from './Icon';

type Props = {
  icon: IconName;
  /** 버튼에 보이는 글 */
  title: string;
  /** 스크린리더에 읽히는 이름(무엇이 일어나는지) */
  label: string;
  onPress: () => void;
  /** 켜고 끄는 버튼이면 지금 상태 — 켜지면 아이콘이 통 튄다 */
  on?: boolean;
  disabled?: boolean;
};

/** 가게 상세의 네모 버튼(저장·가봤어요·전화·공유). 켜짐은 색과 함께 아이콘 모양도 바뀐다 */
export function IconAction({ icon, title, label, onPress, on, disabled }: Props) {
  const t = useTheme();
  const pop = usePop(!!on);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: on, disabled: !!disabled }}
      style={[styles.btn, cardShadow(t, 4), { backgroundColor: on ? t.brandSoft : t.card, opacity: disabled ? 0.45 : 1 }]}
    >
      <Animated.View style={pop}>
        <Icon name={icon} size={26} color={on ? t.brand : t.icon} accent={on ? t.card : t.iconAccent} />
      </Animated.View>
      <Text style={[styles.title, { color: on ? t.accent : t.text }]} numberOfLines={1}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { flex: 1, height: 64, borderRadius: radius.tile, alignItems: 'center', justifyContent: 'center', gap: 3 },
  title: { fontSize: font.small, fontWeight: '700', letterSpacing: tight.body },
});
