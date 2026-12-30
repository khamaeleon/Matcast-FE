import { SvgXml } from 'react-native-svg';

import { iconSvg } from '../art/icons';
import { programIcon } from '../lib/programIcons';
import { themeFor } from '../theme';

/** 프로그램 아이콘(두 색) — 언제나 크림색 접시(theme plate) 위에 올리므로 두 테마에서 같은 색. 없는 프로그램이면 아무것도 그리지 않는다 */
export function ProgramIcon({ programId, size }: { programId: string; size: number }) {
  const art = programIcon(programId);
  const t = themeFor('white');
  return art ? <SvgXml xml={iconSvg(art, t.icon, t.iconAccent)} width={size} height={size} /> : null;
}
