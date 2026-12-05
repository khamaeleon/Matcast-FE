import type { Place } from '../api/places';
import { distanceMeters, type LatLng } from './geo';

export type PlaceFilter = { query?: string; programId?: string | null; radiusM?: number | null; me?: LatLng | null };
export type PlaceSort = 'distance' | 'recent';

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, '');

/** 검색어(가게명·지역·메뉴·주소), 프로그램, 반경(내 위치를 알 때만) */
export function filterPlaces(places: Place[], f: PlaceFilter): Place[] {
  const q = f.query ? norm(f.query) : '';
  return places.filter((p) => {
    if (f.programId && !p.programs.some((b) => b.id === f.programId)) return false;
    if (f.radiusM && f.me && distanceMeters(f.me, p) > f.radiusM) return false;
    if (!q) return true;
    const hay = [p.name, p.address ?? '', ...p.appearances.flatMap((a) => [a.region, a.menu ?? ''])].map(norm).join('|');
    return hay.includes(q);
  });
}

const latest = (p: Place) => Math.max(0, ...p.appearances.map((a) => a.episodeNo));

/** 가까운 순(위치를 모르면 원래 순서) / 최신 회차 순 */
export function sortPlaces(places: Place[], sort: PlaceSort, me: LatLng | null): Place[] {
  if (sort === 'recent') return [...places].sort((a, b) => latest(b) - latest(a));
  if (!me) return places;
  return [...places].sort((a, b) => distanceMeters(me, a) - distanceMeters(me, b));
}
