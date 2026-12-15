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
const star = 'm12 4 2.4 5 5.4.7-4 3.8 1 5.4L12 16.3 7.2 18.9l1-5.4-4-3.8 5.4-.7Z';
const bubble = 'M4 7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-6l-4 3.5V16a3 3 0 0 1-3-3Z';

export const PROGRAM_ICONS: Record<string, ProgramIconDef> = {
  // 잔과 음표: 성시경의 먹을텐데
  meogeultende: {
    paths: ['M5 5h8l-1 7a3 3 0 0 1-6 0ZM9 15v5M6 20h6', 'M17 12V4l4-1v7', circle(15.5, 13, 1.5)],
    small: ['M4 5h10l-1 7a4 4 0 0 1-8 0ZM9 16v4M6 20h6', 'M18 4v9M18 4l3-1'],
  },
  // 재생 표시가 있는 접시: 맛있겠다 Yummy
  yummy: { paths: [circle(12, 12, 8.5), 'm10 8 6 4-6 4Z'], small: [circle(12, 12, 8.5), 'm10 8 6 4-6 4Z'] },
  // 물고기: 회사랑
  hoesarang: {
    paths: ['M4 12c4-7 10-7 14 0-4 7-10 7-14 0ZM18 12l3-4v8Z', 'M8 9c2 2 2 4 0 6', 'M13 10h.01'],
    small: ['M3 12c4-7 10-7 14 0-4 7-10 7-14 0ZM17 12l4-4v8Z', 'M12 10h.01'],
  },
  // 섬과 파도: 섬마을훈태
  hoontae: {
    paths: ['M3 17c4-7 14-7 18 0M3 20q3-2 6 0t6 0t6 0', 'M12 13V5M12 6q-4-5-7 0M12 6q4-5 7 0'],
    small: ['M3 18c4-7 14-7 18 0M12 14V5M12 6 7 4M12 6l5-2'],
  },
  // 뼈가 붙은 고기: 정육왕
  jeongyukwang: {
    paths: ['M7 5c5-4 14 2 12 8-1 4-6 5-9 2S3 9 7 5Z', 'm9 15-3 3M6 18c-3-3-5 2-2 2 0 3 5 1 2-2', circle(13, 9, 2.5)],
    small: ['M7 5c5-4 14 2 12 8-1 4-6 5-9 2S3 9 7 5Z', 'm9 15-5 5', circle(13, 9, 2)],
  },
  // 면과 젓가락: 츄릅켠
  chureupkyeon: {
    paths: [bowl, 'M8 19h8M8 12V8q0-2 2-2h7M12 12V9h5M6 4l15 3M6 7l15 3'],
    small: [bowl, 'M8 12V7h9M12 12V9h5M6 4l15 3'],
  },
  // 도시락: 김사원 세끼
  kimsawon: {
    paths: ['M4 7h16v13H4ZM9 7V4h6v3M4 13h16M12 13v7', 'M7 10h.01M16 16h.01'],
    small: ['M4 7h16v13H4ZM9 7V4h6v3M4 13h16M12 13v7'],
  },
  // 왕관과 떡볶이 접시: 떡볶퀸
  tteokbokqueen: {
    paths: ['M6 9 5 4l4 3 3-4 3 4 4-3-1 5Z', 'M3 14h18l-3 6H6Z', 'm7 12 2 4m3-4 2 4m3-4 2 4'],
    small: ['M6 9 5 4l4 3 3-4 3 4 4-3-1 5Z', 'M3 14h18l-3 6H6Z'],
  },
  // 서빙 돔: 더들리
  dudley: {
    paths: ['M4 17a8 8 0 0 1 16 0ZM2 20h20M12 9V6M10 6h4', 'M7 14a5 5 0 0 1 3-3'],
    small: ['M4 17a8 8 0 0 1 16 0ZM2 20h20M12 9V6M10 6h4'],
  },
  // 열쇠 구멍: 비밀이야
  bimiliya: {
    paths: [circle(12, 12, 9), 'M10 12a3 3 0 1 1 4 0l1 6H9Z'],
    small: [circle(12, 12, 9), 'M10 12a3 3 0 1 1 4 0l1 6H9Z'],
  },
  // 별: 방송이 아니라 직접 추천하는 '추천 맛집'
  my_picks: { paths: [star], small: [star] },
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
