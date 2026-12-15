import type { Appearance, Place } from '../api/places';
import { distanceMeters, type LatLng } from './geo';
import { episodeNo } from './links';

/** 지도 아래 가게 카드에 한 번에 싣는 가게 수 (넘기는 목록이라 많을 필요가 없다) */
export const CAROUSEL_SIZE = 20;

/** 기준점에서 가까운 가게 limit 곳, 가까운 순 */
export function nearestPlaces(places: Place[], center: LatLng, limit = CAROUSEL_SIZE): Place[] {
  return places
    .map((p) => ({ p, d: distanceMeters(center, p) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, limit)
    .map((x) => x.p);
}

/** 카드 맨 위 '방송 정보'로 보여 줄 회차 — 1등으로 나온 회차가 있으면 그것, 없으면 첫 회차 */
export function headlineAppearance(place: Place): Appearance | null {
  return place.appearances.find((a) => a.rank === 1) ?? place.appearances[0] ?? null;
}

/** 카드 머리줄: 프로그램 짧은 이름(배지로) + 'EP.105 · 영월' (회차 + 지역, 지역은 있을 때만) */
export function broadcastParts(place: Place): { program: string; color: string; episode: string } | null {
  const a = headlineAppearance(place);
  if (!a) return null;
  const badge = place.programs.find((p) => p.id === a.programId);
  return { program: badge?.shortName ?? a.programName, color: badge?.color ?? '#999999', episode: [episodeNo(a), a.region].filter(Boolean).join(' · ') };
}

/** '또간집 EP.105 · 영월' — 스크린리더 등 한 줄 글로 */
export function broadcastLine(place: Place): string | null {
  const b = broadcastParts(place);
  return b ? `${b.program} ${b.episode}` : null;
}

/** 지도를 처음 맞출 때 화면에 넣을 가까운 가게 수 */
export const FIT_COUNT = 5;

/** 내 위치 + 가까운 가게 n 곳 — 지도 fitTo 에 넘길 지점들 */
export const fitPoints = (me: LatLng, places: Place[], n = FIT_COUNT): LatLng[] =>
  [me, ...nearestPlaces(places, me, n).map((p) => ({ lat: p.lat, lng: p.lng }))];
