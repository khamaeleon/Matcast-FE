import Svg, { Path } from 'react-native-svg';

import { programIcon } from '../lib/programIcons';

type Props = { programId: string; size: number; color: string; strokeWidth?: number; small?: boolean };

/** 프로그램 아이콘(선). 아이콘이 없는 프로그램이면 아무것도 그리지 않는다 */
export function ProgramIcon({ programId, size, color, strokeWidth = 2.2, small = true }: Props) {
  const def = programIcon(programId);
  if (!def) return null;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" accessible={false}>
      {(small ? def.small : def.paths).map((d) => <Path key={d} d={d} />)}
    </Svg>
  );
}
