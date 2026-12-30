import type { Appearance, Place } from '../api/places';
import { distanceMeters, type LatLng } from './geo';
import { appearanceLine, categoryLabel } from './links';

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

/** 지도를 처음 맞출 때 화면에 넣을 가까운 가게 수 */
export const FIT_COUNT = 5;

/** 내 위치 + 가까운 가게 n 곳 — 지도 fitTo 에 넘길 지점들 */
export const fitPoints = (me: LatLng, places: Place[], n = FIT_COUNT): LatLng[] =>
  [me, ...nearestPlaces(places, me, n).map((p) => ({ lat: p.lat, lng: p.lng }))];

/** 방송 배지 글 '또간집 105화 1등'(프로그램·회차·순위) — 회차를 모르면 프로그램 이름만 */
export function broadcastPill(place: Place): string | null {
  const a = headlineAppearance(place);
  if (!a) return null;
  const program = place.programs.find((p) => p.id === a.programId)?.shortName ?? a.programName;
  return [program, a.episodeNo > 0 ? `${a.episodeNo}화` : null, a.rank === 1 ? '1등' : null].filter(Boolean).join(' ');
}

/** 카드의 '지역, 메뉴' 줄 — 없는 것은 빼고, 둘 다 없으면 업종, 그것도 없으면 주소 */
export function placeLine(place: Place): string {
  const a = headlineAppearance(place);
  return (a && appearanceLine(a)) || categoryLabel(place.category) || place.address || '';
}
