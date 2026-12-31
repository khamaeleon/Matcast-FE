import { Linking } from 'react-native';

import type { Appearance, Place } from '../api/places';

export const videoUrl = (videoId: string) => `https://www.youtube.com/watch?v=${videoId}`;

/** 나온 방송 한 줄 '또간집 105화 1등' — 회차를 모르면(0회) 프로그램 이름만 */
export const appearanceTitle = (a: Pick<Appearance, 'programName' | 'episodeNo' | 'rank'>) =>
  [a.programName, a.episodeNo > 0 ? `${a.episodeNo}화` : null, a.rank === 1 ? '1등' : null].filter(Boolean).join(' ');

/** '영월, 단종 수라상' — 지역과 메뉴. 회차를 모르는 묶음은 지역 자리에 '회차 미확인' 이 들어 있어 뺀다 */
export const appearanceLine = (a: Pick<Appearance, 'region' | 'menu'>) =>
  [a.region === '회차 미확인' ? null : a.region, a.menu].filter(Boolean).join(', ');

/** 기기 기본 지도 앱(geo: 링크) */
export const fallbackDirectionsUrl = (p: Place) => `geo:${p.lat},${p.lng}?q=${encodeURIComponent(p.name)}`;

/** 카카오맵 장소 페이지, 카카오 장소 id 가 없으면 기본 지도 */
export const directionsUrl = (p: Place) =>
  p.kakaoPlaceId ? `kakaomap://place?id=${p.kakaoPlaceId}` : fallbackDirectionsUrl(p);

/** 웹 페이지를 휴대폰 브라우저로 연다 */
export const openWeb = (url: string) => Linking.openURL(url).catch(() => {});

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
