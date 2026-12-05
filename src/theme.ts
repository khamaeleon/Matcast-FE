import { useColorScheme } from 'react-native';

/*
 * 색·글자 크기·모서리를 여기 한 곳에 모은다. 디자인·테마를 바꿀 때는 이 파일만 고치면 된다.
 * (화면 코드에는 색 값을 직접 쓰지 않는다)
 */
const light = {
  bg: '#FFFFFF', card: '#FFFFFF', soft: '#F2F3F5', text: '#14161F', sub: '#5A5E6B', line: '#ECEDF0',
  accent: '#C2410C', accentSoft: '#FFF1EB', onAccent: '#FFFFFF', info: '#2F55D4', infoSoft: '#EEF2FF',
  win: '#FFD24A', onWin: '#14161F', danger: '#D93838', chip: '#FFFFFF', chipOn: '#14161F', onChipOn: '#FFFFFF',
};
const dark: typeof light = {
  bg: '#0E0F14', card: '#1A1C24', soft: '#22252F', text: '#F4F5F7', sub: '#A3A7B3', line: '#2A2D38',
  accent: '#FF7A50', accentSoft: '#3A2219', onAccent: '#14161F', info: '#7C9BFF', infoSoft: '#1E2640',
  win: '#FFD24A', onWin: '#14161F', danger: '#FF6B6B', chip: '#1A1C24', chipOn: '#F4F5F7', onChipOn: '#14161F',
};

export const font = { title: 26, h2: 17, body: 15, small: 13, tiny: 11 } as const;
export const radius = { card: 16, button: 14, pill: 999 } as const;

export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
