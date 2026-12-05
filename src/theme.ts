import { useThemeStore, type ThemeMode } from './store/theme';

/*
 * 색·글자 크기·모서리를 여기 한 곳에 모은다. 디자인·테마를 바꿀 때는 이 파일만 고치면 된다.
 * (화면 코드에는 색 값을 직접 쓰지 않는다)
 * 디자인: 캔버스 시안 E — 진한 잉크색 굵은 글씨 + 메인색 하나, 회색 지도 위에 떠 있는 흰 카드.
 * 메인색(brand)은 주황: 버튼·고른 항목처럼 채우는 데만 쓰고, 그 위 글자는 잉크색(onBrand — 흰 글자보다 잘 읽힘).
 * accent 는 흰 바탕에서도 읽히는 진한 주황(링크·강조 글자).
 * 테마는 화이트·다크 두 가지, MY 탭에서 고른다 → store/theme. 기본은 화이트.
 */
const white = {
  bg: '#FFFFFF', card: '#FFFFFF', soft: '#F3F4F7', text: '#15122E', sub: '#6B6F80', line: '#ECEDF1',
  brand: '#FF7A1F', onBrand: '#15122E', brandSoft: '#FFF0E3', brandLine: '#F26A0A',
  accent: '#B84A00', accentSoft: '#FFF0E3', onAccent: '#FFFFFF', info: '#2F55D4', infoSoft: '#EEF2FF',
  win: '#FFD24A', onWin: '#15122E', danger: '#D93838', chip: '#FFFFFF', chipOn: '#15122E', onChipOn: '#FFFFFF',
  me: '#7B61FF', shadow: '#15122E',
};
const dark: typeof white = {
  bg: '#0F0E17', card: '#1A1926', soft: '#232232', text: '#F4F3F8', sub: '#A3A1B3', line: '#2C2B3B',
  brand: '#FF8A3D', onBrand: '#15122E', brandSoft: '#3A2414', brandLine: '#FF8A3D',
  accent: '#FF9A55', accentSoft: '#3A2414', onAccent: '#FFFFFF', info: '#8EA6FF', infoSoft: '#1E2640',
  win: '#FFD24A', onWin: '#15122E', danger: '#FF6B6B', chip: '#1A1926', chipOn: '#F4F3F8', onChipOn: '#15122E',
  me: '#9C88FF', shadow: '#000000',
};

/** 글자 크기. 제목은 굵고(900) 자간을 좁혀(letterSpacing) 쓴다 */
export const font = { hero: 34, title: 28, h2: 18, body: 15, small: 13, tiny: 11 } as const;
export const tight = { hero: -1.6, title: -1.1, h2: -0.5, body: -0.2 } as const;
export const radius = { card: 22, button: 18, pill: 999 } as const;

export type Theme = typeof white;
export const themeFor = (mode: ThemeMode): Theme => (mode === 'dark' ? dark : white);
export const useTheme = (): Theme => themeFor(useThemeStore((s) => s.mode));
export const useThemeMode = (): ThemeMode => useThemeStore((s) => s.mode);

/** 떠 있는 카드 그림자(크고 부드럽게) */
export const floating = (t: Theme) => ({
  elevation: 8, shadowColor: t.shadow, shadowOpacity: 0.12, shadowRadius: 18, shadowOffset: { width: 0, height: 8 },
});
