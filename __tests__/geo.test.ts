import { distanceMeters, formatDistance } from '../src/lib/geo';

describe('distanceMeters', () => {
  it('서울시청 ↔ 광화문은 약 1km', () => {
    const d = distanceMeters({ lat: 37.5663, lng: 126.9779 }, { lat: 37.5759, lng: 126.9768 });
    expect(d).toBeGreaterThan(1000);
    expect(d).toBeLessThan(1200);
  });
});

describe('formatDistance', () => {
  it('위치를 모르면 null', () => expect(formatDistance(null)).toBeNull());
  it('1km 미만은 10m 단위', () => expect(formatDistance(347)).toBe('350m'));
  it('1km 이상은 소수 한 자리 km', () => expect(formatDistance(1234)).toBe('1.2km'));
});
