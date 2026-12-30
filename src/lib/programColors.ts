import type { Place } from '../api/places';
import { readableOn } from './color';

/**
 * 프로그램 이름 배지 색 — 17개가 서로 헷갈리지 않게 앱에서 정한다(2026-12-11).
 * 서버 programs.color 는 비슷한 색끼리 몰려 있어서(또간집·떡볶퀸 주황, 3대·맛있겠다·정육왕 빨강 등) 앱에서 덮어쓴다.
 * 여기에 없는 새 프로그램은 서버 색을 그대로 쓴다. 바꿀 때는 __tests__/programColors.test.ts 의 '서로 다른 색' 검사를 통과해야 한다.
 */
export const PROGRAM_COLORS: Record<string, string> = {
  ttoganjip: '#EA580C', // 주황
  tteokbokqueen: '#DC2626', // 빨강
  three_kings: '#9F1239', // 진홍
  yummy: '#DB2777', // 분홍
  chureupkyeon: '#C026D3', // 자홍
  life_master: '#7C3AED', // 보라
  dudley: '#4338CA', // 남색
  tasty_guys: '#2563EB', // 파랑
  hoesarang: '#0284C7', // 하늘
  kimsawon: '#0E7490', // 짙은 청록
  wednesday_food: '#0D9488', // 청록
  baekban: '#15803D', // 초록
  hoontae: '#65A30D', // 연두
  my_picks: '#A16207', // 금색
  jeongyukwang: '#92400E', // 갈색
  meogeultende: '#475569', // 회청
  bimiliya: '#111827', // 먹색
};

export const programColor = (id: string, fallback: string) => PROGRAM_COLORS[id] ?? fallback;

/** 가게 목록의 프로그램 배지 색을 앱 색으로 */
export const withProgramColors = (places: Place[]): Place[] =>
  places.map((p) => ({ ...p, programs: p.programs.map((b) => ({ ...b, color: programColor(b.id, b.color) })) }));

/** 프로그램 표지 바탕 — 그 위 작은 흰 글자도 읽히게(대비 4.5) 필요하면 조금 진하게 */
export const coverColor = (color: string) => readableOn(color, '#FFFFFF', 4.5);
