import { API_URL } from '../api/client';
import { photoSrc, type PlacePhoto } from '../api/details';
import type { Place } from '../api/places';

/** 가게 음식 사진의 전체 주소. 등록한 사진이 없으면(예전 캐시 포함) null → 화면은 음식 그림을 쓴다 */
export function foodPhotoUri(place: Pick<Place, 'foodPhoto'>, size: 'thumb' | 'large'): string | null {
  const path = size === 'large' ? place.foodPhoto?.url : place.foodPhoto?.thumbUrl;
  return path ? `${API_URL}${path}` : null;
}

export type HeroSlide = { uri: string; credit: string | null; link: string | null };

/** 상세 대표 자리에 넘겨 볼 사진: 등록한 음식 사진이 맨 앞, 그 뒤로 구글 가게 사진. 못 불러온 것은 뺀다 */
export function heroSlides(place: Pick<Place, 'foodPhoto'>, photos: PlacePhoto[], failed: string[]): HeroSlide[] {
  const own = foodPhotoUri(place, 'large');
  return [
    ...(own ? [{ uri: own, credit: place.foodPhoto?.credit ?? null, link: null }] : []),
    ...photos.map((p) => {
      const by = p.attributions[0];
      return { uri: photoSrc(p.url), credit: by ? `사진: ${by.name}, Google` : '사진: Google', link: by?.uri ?? null };
    }),
  ].filter((s) => !failed.includes(s.uri));
}
