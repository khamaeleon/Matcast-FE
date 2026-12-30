import { API_URL } from '../api/client';
import type { Place } from '../api/places';

/** 가게 음식 사진의 전체 주소. 등록한 사진이 없으면(예전 캐시 포함) null → 화면은 음식 그림을 쓴다 */
export function foodPhotoUri(place: Pick<Place, 'foodPhoto'>, size: 'thumb' | 'large'): string | null {
  const path = size === 'large' ? place.foodPhoto?.url : place.foodPhoto?.thumbUrl;
  return path ? `${API_URL}${path}` : null;
}
