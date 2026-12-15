import { useThemeStore, type ThemeMode } from './store/theme';

/*
 * 색·글자 크기·모서리를 여기 한 곳에 모은다. 디자인·테마를 바꿀 때는 이 파일만 고치면 된다.
 * (화면 코드에는 색 값을 직접 쓰지 않는다)
 * 디자인: 배치는 시안 C '방송 편성표' + 시안 A 카드 넘기기, 색은 '간장 브라운 + 귤색'(2026-12-11).
 * - 채널 바·글자는 진한 간장 갈색(bar, text), 바탕은 크림, 카드는 흰색.
 * - 메인색(brand)은 귤색 — 지도 핀·주요 버튼을 채우는 데만 쓰고, 그 위 글자·아이콘은 onBrand(흰색).
 * - 1등은 빨강(win), ON AIR 점·고른 채널 밑줄은 귤색(onAir). 강조 글자(회차·링크)는 진한 주황(accent).
 * - 프로그램별 색(서버 programs.color)은 이름 배지의 테두리·글자에만 쓴다(badge = 배지 바탕 흰색, 다크에서도 흰색). 지도 핀·알약은 메인색 한 색.
 * 테마는 화이트·다크 두 가지, MY 탭에서 고른다 → store/theme. 기본은 화이트.
 */
const white = {
  bg: '#FFF7EC', card: '#FFFFFF', soft: '#F7EBDD', text: '#3B2A21', sub: '#8A7565', line: '#EBDCCB',
  brand: '#FF7A1F', onBrand: '#FFFFFF', brandSoft: '#FFE9D6', brandLine: '#FF7A1F',
  accent: '#C2410C', accentSoft: '#FFE9D6', onAccent: '#FFFFFF', info: '#2F55D4', infoSoft: '#EEF2FF',
  win: '#D7262E', onWin: '#FFFFFF', onAir: '#FF7A1F', danger: '#C62A25', chip: '#FFFFFF', chipOn: '#3B2A21', onChipOn: '#FFFFFF',
  bar: '#3B2A21', onBar: '#FFF7EC', barSub: '#B59C86', barField: '#55402F', badge: '#FFFFFF',
  me: '#2F55D4', shadow: '#3B2A21',
};
const dark: typeof white = {
  bg: '#17110D', card: '#221A15', soft: '#2E241D', text: '#F7EDE2', sub: '#B3A08F', line: '#3A2E25',
  brand: '#FF8A3D', onBrand: '#FFFFFF', brandSoft: '#3A2618', brandLine: '#FF8A3D',
  accent: '#FF9A55', accentSoft: '#3A2618', onAccent: '#FFFFFF', info: '#8EA6FF', infoSoft: '#1E2640',
  win: '#E5484D', onWin: '#FFFFFF', onAir: '#FF8A3D', danger: '#FF6B63', chip: '#221A15', chipOn: '#F7EDE2', onChipOn: '#2A1D17',
  bar: '#2A1D17', onBar: '#F7EDE2', barSub: '#9C8572', barField: '#3B2A21', badge: '#FFFFFF',
  me: '#8EA6FF', shadow: '#000000',
};

/** 글자 크기. 제목은 굵고(900) 자간을 좁혀(letterSpacing) 쓴다 */
export const font = { hero: 34, title: 28, h2: 18, body: 15, small: 13, tiny: 11 } as const;
export const tight = { hero: -1.6, title: -1.1, h2: -0.5, body: -0.2 } as const;
export const radius = { card: 16, button: 12, pill: 999 } as const;

export type Theme = typeof white;
export const themeFor = (mode: ThemeMode): Theme => (mode === 'dark' ? dark : white);
export const useTheme = (): Theme => themeFor(useThemeStore((s) => s.mode));
export const useThemeMode = (): ThemeMode => useThemeStore((s) => s.mode);

/** 화면 가장자리에서 띄운 막대(하단 탭 바·지도 탭 채널 바)의 여백·모서리 — 둘이 같은 모양이 되게 한 곳에 */
export const floatBar = { marginX: 14, edge: 12, radius: radius.card + 8 } as const;
/** 떠 있는 막대 그림자 */
export const floatBarShadow = (t: Theme) => ({
  elevation: 10, shadowColor: t.shadow, shadowOpacity: 0.16, shadowRadius: 16, shadowOffset: { width: 0, height: 6 },
});

/** 떠 있는 카드 그림자(크고 부드럽게) */
export const floating = (t: Theme) => ({
  elevation: 8, shadowColor: t.shadow, shadowOpacity: 0.12, shadowRadius: 18, shadowOffset: { width: 0, height: 8 },
});
