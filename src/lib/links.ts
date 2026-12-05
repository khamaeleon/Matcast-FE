import type { Place } from '../api/places';

export const videoUrl = (videoId: string) => `https://www.youtube.com/watch?v=${videoId}`;

/** 기기 기본 지도 앱(geo: 링크) */
export const fallbackDirectionsUrl = (p: Place) => `geo:${p.lat},${p.lng}?q=${encodeURIComponent(p.name)}`;

/** 카카오맵 장소 페이지, 카카오 장소 id 가 없으면 기본 지도 */
export const directionsUrl = (p: Place) =>
  p.kakaoPlaceId ? `kakaomap://place?id=${p.kakaoPlaceId}` : fallbackDirectionsUrl(p);
