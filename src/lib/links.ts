import { Linking } from 'react-native';

import type { Place } from '../api/places';

export const videoUrl = (videoId: string) => `https://www.youtube.com/watch?v=${videoId}`;

/** 회차 번호 짧게. 0회는 회차를 모르는 가게들을 모아 둔 묶음이다 */
export const episodeNo = (e: { episodeNo: number }) => (e.episodeNo > 0 ? `EP.${e.episodeNo}` : '미확인');
/** 회차 + 지역 ('EP.112 신당'), 0회는 '회차 미확인' */
export const episodeLabel = (e: { episodeNo: number; region: string }) =>
  e.episodeNo > 0 ? `EP.${e.episodeNo} ${e.region}` : '회차 미확인';

/** 기기 기본 지도 앱(geo: 링크) */
export const fallbackDirectionsUrl = (p: Place) => `geo:${p.lat},${p.lng}?q=${encodeURIComponent(p.name)}`;

/** 카카오맵 장소 페이지, 카카오 장소 id 가 없으면 기본 지도 */
export const directionsUrl = (p: Place) =>
  p.kakaoPlaceId ? `kakaomap://place?id=${p.kakaoPlaceId}` : fallbackDirectionsUrl(p);

/** 카카오맵 장소 페이지로, 카카오맵이 없으면 기기 기본 지도로 */
export async function openDirections(p: Place) {
  try {
    await Linking.openURL(directionsUrl(p));
  } catch {
    await Linking.openURL(fallbackDirectionsUrl(p)).catch(() => {});
  }
}

/** '음식점 > 한식 > 육류,고기 > 곱창,막창' → '곱창·막창' */
export function categoryLabel(category: string | null | undefined): string | null {
  if (!category) return null;
  const last = category.split('>').pop()?.trim();
  return last ? last.replace(/,/g, '·') : null;
}

/** 카카오맵 장소 페이지 — 영업시간·메뉴·사진은 공식 API 에 없어서 이 페이지로 안내한다 */
export function kakaoPlaceUrl(p: Place): string | null {
  if (p.kakaoUrl) return p.kakaoUrl;
  return p.kakaoPlaceId ? `https://place.map.kakao.com/${p.kakaoPlaceId}` : null;
}

/** 1등(rank=1)으로 나온 프로그램 id — 1등은 프로그램(또간집)마다의 개념이라 그 프로그램 뱃지에 붙인다 */
export const winnerPrograms = (place: Place): string[] =>
  [...new Set(place.appearances.filter((a) => a.rank === 1).map((a) => a.programId))];
