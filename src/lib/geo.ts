export type LatLng = { lat: number; lng: number };

/** 서울시청 — 위치 권한이 없을 때 지도를 여는 곳 */
export const DEFAULT_CENTER: LatLng = { lat: 37.5663, lng: 126.9779 };

/** 두 지점의 직선거리(m), 하버사인 */
export function distanceMeters(a: LatLng, b: LatLng): number {
  const R = 6_371_000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** 350m / 1.2km — 위치를 모르면 null(화면에서 줄을 숨긴다) */
export function formatDistance(m: number | null): string | null {
  if (m === null) return null;
  if (m < 1000) return `${Math.round(m / 10) * 10}m`;
  return `${(m / 1000).toFixed(1)}km`;
}

/** 반경 칩 이름: 1000 → "반경 1km", 500 → "반경 500m" */
export const radiusLabel = (m: number) => (m >= 1000 ? `반경 ${m / 1000}km` : `반경 ${m}m`);
