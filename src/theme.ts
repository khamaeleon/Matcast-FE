import { ACCENTS, useThemeStore, type AccentKey } from './store/theme';

/*
 * 색·글자 크기·모서리를 여기 한 곳에 모은다. 디자인·테마를 바꿀 때는 이 파일만 고치면 된다.
 * (화면 코드에는 색 값을 직접 쓰지 않는다)
 * 화이트 테마 하나만 쓴다(기기가 다크 모드여도 흰 바탕). 강조색(accent)은 MY 탭에서 고른다 → store/theme.
 */
const white = {
  bg: '#FFFFFF', card: '#FFFFFF', soft: '#F4F5F7', text: '#14161F', sub: '#5A5E6B', line: '#E8E9ED',
  accent: ACCENTS.orange.accent as string, accentSoft: ACCENTS.orange.accentSoft as string, onAccent: '#FFFFFF',
  info: '#2F55D4', infoSoft: '#EEF2FF',
  win: '#FFD24A', onWin: '#14161F', danger: '#D93838', chip: '#FFFFFF', chipOn: '#14161F', onChipOn: '#FFFFFF',
};

export const font = { title: 26, h2: 17, body: 15, small: 13, tiny: 11 } as const;
export const radius = { card: 16, button: 14, pill: 999 } as const;

export type Theme = typeof white;
export const themeFor = (accent: AccentKey): Theme => ({ ...white, accent: ACCENTS[accent].accent, accentSoft: ACCENTS[accent].accentSoft });
export const useTheme = (): Theme => themeFor(useThemeStore((s) => s.accent));
