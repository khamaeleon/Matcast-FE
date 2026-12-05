import { apiGet } from './client';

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
  videoId: string;
  rank: number | null;
  menu: string | null;
};

export type Place = {
  id: number;
  name: string;
  address: string | null;
  lat: number;
  lng: number;
  phone: string | null;
  kakaoPlaceId: string | null;
  programs: ProgramBadge[];
  appearances: Appearance[];
};

export const fetchPlaces = () => apiGet<Place[]>('/places');

export type Program = { id: string; name: string };
export const fetchPrograms = () => apiGet<Program[]>('/programs');
