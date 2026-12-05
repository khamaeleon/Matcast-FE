import { API_URL, apiGet } from './client';

/* 응답 타입 — Matcast-BE GET /places/:id/details (Google Places 사진·영업시간) */
export type PhotoAttribution = { name: string; uri: string | null };
export type PlacePhoto = { url: string; width: number; height: number; attributions: PhotoAttribution[] };
export type PlaceDetails = { photos: PlacePhoto[]; openingHours: string[] | null; googleMapsUri: string | null };

export const EMPTY_DETAILS: PlaceDetails = { photos: [], openingHours: null, googleMapsUri: null };

/** 서버가 준 /photos?... 를 Image 에 넣을 전체 주소로 */
export const photoSrc = (url: string) => `${API_URL}${url}`;

const cache = new Map<number, PlaceDetails>();

/** 가게 사진·영업시간. 앱이 켜져 있는 동안 한 번만 받는다. 실패하면 빈 정보(캐시하지 않음). */
export async function getPlaceDetails(id: number): Promise<PlaceDetails> {
  const hit = cache.get(id);
  if (hit) return hit;
  try {
    const d = await apiGet<PlaceDetails>(`/places/${id}/details`);
    cache.set(id, d);
    return d;
  } catch {
    return EMPTY_DETAILS;
  }
}
