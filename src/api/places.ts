import { apiGet, request } from './client';

/* 응답 타입 — Matcast-BE GET /places (src/routes/public.js) */

/** 가게에 붙는 프로그램 뱃지 */
export type ProgramBadge = { id: string; shortName: string; color: string };

/** 가게가 나온 회차 하나 */
export type Appearance = {
  programId: string;
  programName: string;
  episodeNo: number;
  episodeTitle: string;
  region: string;
  /** 영상 링크가 없는 회차도 있다(옛 TV 회차 등) */
  videoId: string | null;
  rank: number | null;
  menu: string | null;
};

/** 주소는 API 서버 기준 경로. url = 긴 변 1200px, thumbUrl = 400px 정사각형 */
export type FoodPhoto = { url: string; thumbUrl: string; credit: string | null };

export type Place = {
  id: number;
  name: string;
  address: string | null;
  lat: number;
  lng: number;
  phone: string | null;
  kakaoPlaceId: string | null;
  /** 카카오 업종 분류 '음식점 > 한식 > 곱창,막창' (서버 002 이전 캐시에는 없음) */
  category?: string | null;
  /** 카카오맵 장소 페이지 (영업시간·메뉴·사진은 여기서) */
  kakaoUrl?: string | null;
  /** 어드민이 등록한 음식 사진. 없으면 null, 예전 캐시에는 필드가 없다 — 읽을 때는 lib/foodPhoto 를 쓴다 */
  foodPhoto?: FoodPhoto | null;
  programs: ProgramBadge[];
  appearances: Appearance[];
};

/** 2.6MB 라 푸는 데도 시간이 든다. 저장해 둔 것과 같으면 풀지 않게 글자 그대로 받는다 */
export const fetchPlacesText = () => request<string>('GET', '/places', { text: true });

export type Program = { id: string; name: string };
export const fetchPrograms = () => apiGet<Program[]>('/programs');
