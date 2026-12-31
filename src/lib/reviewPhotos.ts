import type { ReviewPhoto } from '../api/reviews';

/** 서버(Matcast-BE src/reviews/store.js·src/photos/store.js)와 같은 제한 */
export const PHOTOS_MAX = 5;
export const LARGE = { side: 1200, bytes: 600 * 1024 };
export const THUMB = { side: 400, bytes: 100 * 1024 };

/** 쓰기 화면의 사진 한 장. uri 는 휴대폰에서 고른 것, saved 는 서버에 올라간 것(올린 뒤에는 둘 다 있다) */
export type FormPhoto = { id: string; uri?: string; saved?: ReviewPhoto };

/** 긴 변이 side 를 넘을 때만 줄인 크기 */
export function fit(width: number, height: number, side: number) {
  const k = Math.min(1, side / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * k)), height: Math.max(1, Math.round(height * k)) };
}

/** 가운데를 정사각형으로 자를 자리 */
export function centerSquare(width: number, height: number) {
  const size = Math.min(width, height);
  return { originX: Math.floor((width - size) / 2), originY: Math.floor((height - size) / 2), width: size, height: size };
}

/** base64 글자를 풀었을 때의 크기 */
export const base64Bytes = (s: string) => Math.floor((s.length * 3) / 4) - (s.endsWith('==') ? 2 : s.endsWith('=') ? 1 : 0);

/** 고른 사진을 뒤에 더한다. 이미 고른 사진은 빼고, 넘치면 앞에서부터 PHOTOS_MAX 장만 */
export function addPicked(list: FormPhoto[], uris: string[]): FormPhoto[] {
  const next = [...list];
  for (const uri of uris) if (!next.some((p) => p.uri === uri)) next.push({ id: uri, uri });
  return next.slice(0, PHOTOS_MAX);
}
