/*
 * 맛캐스트 로고 '젓가락 안테나'(2026-12-30 사용자 선택, 시안 C) — 안테나가 젓가락인 웃는 텔레비전.
 * 여기가 원본이다. scripts/make-icons.mjs 가 이 파일로 앱 아이콘·스플래시·파비콘 PNG 를 만들고,
 * 움직이는 스플래시(components/AnimatedSplash)는 조각(LOGO_PARTS)을 겹쳐 따로 움직인다. 모두 200×200 칸.
 */
export const LOGO_BG = '#FFC93C';
export const LOGO_INK = '#3B2114';
/** 스플래시의 로고 칸(dp). 시스템 스플래시의 imageWidth(app.config.ts)와 같아야 이어질 때 튀지 않는다 */
export const SPLASH_LOGO = 180;
const ORANGE = '#FF7A1F', CREAM = '#FFF6E6', CHEEK = '#FFC3A3', TONGUE = '#FF6B5E', WHITE = '#FFFFFF';

const stick = (from: string, mid: string, tip: string, ink: string, end: string) =>
  `<path d="M${from}L${tip}" stroke="${ink}" stroke-width="10" stroke-linecap="round"/><path d="M${mid}L${tip}" stroke="${end}" stroke-width="10" stroke-linecap="round"/>`;
const feet = (c: string) => `<rect x="54" y="160" width="20" height="22" rx="8" fill="${c}"/><rect x="126" y="160" width="20" height="22" rx="8" fill="${c}"/>`;
const eyes = (c: string) => `<circle cx="74" cy="110" r="7" fill="${c}"/><circle cx="126" cy="110" r="7" fill="${c}"/>`;
const mouth = (c: string) => `<path d="M82 120H118C118 136 111 142 100 142S82 136 82 120Z" fill="${c}"/>`;

/** 겹치는 차례대로. body 는 화면이 꺼진 텔레비전(시스템 스플래시도 이 모습) */
export const LOGO_PARTS = {
  stickLeft: stick('96 74', '68 34', '60 22', LOGO_INK, WHITE),
  stickRight: stick('104 74', '132 34', '140 22', LOGO_INK, WHITE),
  body: `${feet(LOGO_INK)}<rect x="26" y="66" width="148" height="106" rx="32" fill="${ORANGE}"/><rect x="42" y="82" width="116" height="74" rx="22" fill="${LOGO_INK}"/>`,
  screen: `<rect x="42" y="82" width="116" height="74" rx="22" fill="${CREAM}"/><circle cx="61" cy="126" r="7" fill="${CHEEK}"/><circle cx="139" cy="126" r="7" fill="${CHEEK}"/>${mouth(LOGO_INK)}`,
  eyes: eyes(LOGO_INK),
  tongue: `<path d="M91 131Q100 126 109 131V139A9 9 0 0 1 91 139Z" fill="${TONGUE}"/>`,
} as const;

export const logoSvg = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none">${inner}</svg>`;
export const LOGO = logoSvg(Object.values(LOGO_PARTS).join(''));
/** 한 색 모양(안드로이드 테마 아이콘) — 화면은 뚫고 눈과 입만 남긴다 */
export const LOGO_MONO = logoSvg(
  stick('96 74', '68 34', '60 22', WHITE, WHITE) + stick('104 74', '132 34', '140 22', WHITE, WHITE) + feet(WHITE) +
  `<path fill-rule="evenodd" fill="${WHITE}" d="M58 66H142A32 32 0 0 1 174 98V140A32 32 0 0 1 142 172H58A32 32 0 0 1 26 140V98A32 32 0 0 1 58 66ZM64 82A22 22 0 0 0 42 104V134A22 22 0 0 0 64 156H136A22 22 0 0 0 158 134V104A22 22 0 0 0 136 82Z"/>` +
  eyes(WHITE) + mouth(WHITE),
);
