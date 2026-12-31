import { useThemeStore, type ThemeMode } from './store/theme';

/*
 * 색·글자·모서리·그림자를 여기 한 곳에 모은다. 디자인·테마를 바꿀 때는 이 파일만 고치면 된다.
 * (화면 코드에는 색 값을 직접 쓰지 않는다. 음식 그림·아이콘 자체의 색은 src/art)
 * 디자인: 시안 A '한 그릇'(2026-12-30) — 크림 바탕, 테두리 없이 아래로 단단한 그림자가 진 흰 카드, 음식 사진/그림 타일, Jua 제목.
 * - 메인색(brand)은 귤색. 그 위 글자·아이콘(onBrand)은 진한 갈색(흰색보다 잘 읽힌다).
 * - 방송 배지(pill)는 살구색 한 색. 프로그램별 색은 프로그램 탭 표지에만.
 * - icon·iconAccent 는 두 색 아이콘(art/icons)의 주색·강조색, iconMuted* 는 고르지 않은 탭. tiles 는 음식 그림 바탕(번호는 art/food 의 foodTile).
 * 테마는 화이트·다크 두 가지, MY 탭에서 고른다 → store/theme. 기본은 화이트.
 */
const white = {
  bg: '#FFF6E6', card: '#FFFFFF', soft: '#FBEAD2', text: '#3B2114', sub: '#7D5B47', line: '#F0DDC2',
  brand: '#FF7A1F', onBrand: '#2B1208', brandSoft: '#FFE9D2',
  pill: '#FFE0C2', onPill: '#8A3200', icon: '#3B2114', iconAccent: '#FF7A1F', iconMuted: '#8F6F59', iconMutedAccent: '#E8BE97',
  accent: '#B34400',
  danger: '#C62A25', plate: '#FFF6E6', onCover: '#FFFFFF', kakao: '#FEE500', onKakao: '#191919', google: '#FFFFFF', onGoogle: '#1F1F1F', googleLine: '#747775',
  blur: 'rgba(59, 33, 20, 0.6)', faint: 'rgba(59, 33, 20, 0.01)',
  hard: 'rgba(120, 60, 10, 0.17)', dim: '#000000',
  tiles: ['#C9E2A4', '#FFC3A3', '#BFE0EA', '#FFD98A', '#FFD0C8'],
};
const dark: typeof white = {
  bg: '#1A110B', card: '#2A1D15', soft: '#38281D', text: '#FBEEDD', sub: '#C6AB95', line: '#443125',
  brand: '#FF8A3D', onBrand: '#2B1208', brandSoft: '#43291A',
  pill: '#51321E', onPill: '#FFCDA3', icon: '#FBEEDD', iconAccent: '#FF8A3D', iconMuted: '#A88D78', iconMutedAccent: '#5E4534',
  accent: '#FFA366',
  danger: '#FF7D75', plate: '#FFF6E6', onCover: '#FFFFFF', kakao: '#FEE500', onKakao: '#191919', google: '#FFFFFF', onGoogle: '#1F1F1F', googleLine: '#747775',
  blur: 'rgba(251, 238, 221, 0.55)', faint: 'rgba(251, 238, 221, 0.01)',
  hard: 'rgba(0, 0, 0, 0.42)', dim: '#000000',
  tiles: ['#4B5C3B', '#734A36', '#3C5A66', '#72592F', '#6B4844'],
};

/** 글자 크기 */
export const font = { hero: 30, title: 27, h2: 19, body: 15, small: 13, tiny: 11 } as const;
/** 본문(기기 글꼴)의 자간 */
export const tight = { hero: -0.6, title: -0.5, h2: -0.4, body: -0.2 } as const;
/** 제목·가게 이름 글꼴(Jua). 굵기가 하나뿐이라 fontWeight 를 따로 주지 않는다. 글꼴에 없는 글자는 기기 글꼴로 보인다 */
export const display = { fontFamily: 'Jua', fontWeight: '400', letterSpacing: -0.3 } as const;
export const radius = { card: 24, tile: 20, button: 16, pill: 999 } as const;

export type Theme = typeof white;
export const themeFor = (mode: ThemeMode): Theme => (mode === 'dark' ? dark : white);
export const useTheme = (): Theme => themeFor(useThemeStore((s) => s.mode));
export const useThemeMode = (): ThemeMode => useThemeStore((s) => s.mode);

/** 화면 좌우 여백 */
export const GUTTER = 16;

/** 카드 그림자 — 흐림 없이 아래로 단단하게(카드가 상 위에 놓인 느낌) */
export const cardShadow = (t: Theme, y = 5) => ({ boxShadow: `0px ${y}px 0px ${t.hard}` });
/** 지도 위에 떠 있는 것(검색 막대·카드·버튼) — 단단한 그림자에 부드러운 그림자를 더해 지도와 떼어 놓는다 */
export const floating = (t: Theme, y = 4) => ({ boxShadow: `0px ${y}px 0px ${t.hard}, 0px 6px 16px ${t.hard}` });
