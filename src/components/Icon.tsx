import { memo } from 'react';
import { SvgXml } from 'react-native-svg';

import { ICONS, iconSvg, type IconName } from '../art/icons';
import { useTheme } from '../theme';

export type { IconName };
type Props = { name: IconName; size: number; /** 주색. 기본은 테마 아이콘 색 */ color?: string; /** 강조색 */ accent?: string };

/** 앱 아이콘(두 색). 뜻은 부모의 접근성 이름으로 전한다 */
export const Icon = memo(function Icon({ name, size, color, accent }: Props) {
  const t = useTheme();
  return <SvgXml xml={iconSvg(ICONS[name], color ?? t.icon, accent ?? t.iconAccent)} width={size} height={size} />;
});
