/*
 * 프로그램 아이콘 — 방송사 로고 대신 쓰는 우리만의 선 아이콘(24×24, 흰 선, 프로그램 색 위).
 * 시안: 디자인 캔버스 「7 프로그램 아이콘 시안」. paths = 큰 아이콘, small = 칩·지도 핀처럼 작을 때(선을 줄임).
 * 새 프로그램은 여기에 추가하고, 없으면 첫 글자로 대신한다.
 */
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

export type ProgramIconDef = { paths: string[]; small: string[] };

const house = ['M4 11.5 12 5l8 6.5', 'M6 10v9.5h12V10', 'M14.6 13.4a2.8 2.8 0 1 0 .3 2.6', 'M15 11.6v1.9h-1.9'];
const face = [circle(12, 12, 8.5), 'M8.5 10.2h.01M15.5 10.2h.01', 'M8 13.5c1 2 2.4 3 4 3s3-1 4-3'];
const bowl = 'M3.5 12.5h17a8.5 8.5 0 0 1-17 0Z';
const medal = [circle(12, 9, 5.5), 'm8.6 13.4-1.6 7 5-2.4 5 2.4-1.6-7'];
const crown = 'M4 8.5 7.5 13 12 6l4.5 7L20 8.5 18.5 17h-13Z';
const heart = 'M12 19.5s-7.5-4.3-7.5-9.6A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 2.3c0 5.3-7.5 9.6-7.5 9.6Z';
const bubble = 'M4 7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-6l-4 3.5V16a3 3 0 0 1-3-3Z';

export const PROGRAM_ICONS: Record<string, ProgramIconDef> = {
  // 하트: 방송이 아니라 내가 직접 고른 가게
  my_picks: { paths: [heart], small: [heart] },
  // 집 + 다시 도는 화살표: '또 간 집'
  ttoganjip: { paths: house, small: house },
  // 혀를 내민 웃는 얼굴: 먹방의 '냠'
  tasty_guys: { paths: [...face, 'M12 16.5v1.6a1.4 1.4 0 0 0 2.8 0v-2.4'], small: face },
  // 김이 오르는 밥그릇
  baekban: {
    paths: [bowl, 'M9 19.5h6', 'M8.5 9c-.8-1 .8-2 0-3.2M12 9c-.8-1 .8-2 0-3.2M15.5 9c-.8-1 .8-2 0-3.2'],
    small: [bowl, 'M9 9c-.8-1 .8-2 0-3.2M15 9c-.8-1 .8-2 0-3.2'],
  },
  // 별이 새겨진 메달: 장인
  life_master: { paths: [...medal, 'm12 6.4.9 1.8 2 .3-1.45 1.4.35 2-1.8-1-1.8 1 .35-2L9.1 8.5l2-.3Z'], small: medal },
  // 꼭짓점이 셋인 왕관
  three_kings: { paths: [crown, 'M5.5 20h13', 'M4 8.5h.01M12 6h.01M20 8.5h.01'], small: [crown] },
  // 말풍선 속 포크·나이프: 맛 이야기
  wednesday_food: {
    paths: [bubble, 'M9.5 7v2.5a1.5 1.5 0 0 0 3 0V7M11 9.5V13', 'M15 13V7c-1 .6-1.5 1.8-1.5 3h1.5'],
    small: [bubble, 'M10.5 7v6M14 13V7'],
  },
};

export const programIcon = (programId: string): ProgramIconDef | null => PROGRAM_ICONS[programId] ?? null;
