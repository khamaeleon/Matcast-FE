import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '../theme';

type Props = {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  primary?: boolean;
  active?: boolean;
  activeColor?: string;
  disabled?: boolean;
};

/** 가게 상세의 둥근 아이콘 버튼 (길찾기·전화·공유·저장·가봤어요) */
export function IconAction({ icon, label, onPress, primary, active, activeColor, disabled }: Props) {
  const t = useTheme();
  const bg = primary ? t.accent : active ? t.soft : 'transparent';
  const color = primary ? t.onAccent : active ? (activeColor ?? t.accent) : t.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active, disabled }}
      style={[styles.btn, { backgroundColor: bg, borderColor: primary ? t.accent : active ? (activeColor ?? t.accent) : t.line, opacity: disabled ? 0.35 : 1 }]}
    >
      <Ionicons name={icon} size={18} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
