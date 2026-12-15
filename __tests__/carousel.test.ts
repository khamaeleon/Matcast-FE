import type { Place } from '../src/api/places';
import { broadcastLine, broadcastParts, fitPoints, headlineAppearance, nearestPlaces } from '../src/lib/carousel';

const ap = (over: Partial<Place['appearances'][number]> = {}) => ({
  programId: 'ttoganjip', programName: '또간집', episodeNo: 105, episodeTitle: '', region: '영월', videoId: null, rank: null, menu: null, ...over,
});
const place = (id: number, lat: number, over: Partial<Place> = {}): Place => ({
  id, name: `가게${id}`, address: null, lat, lng: 127, phone: null, kakaoPlaceId: null,
  programs: [{ id: 'ttoganjip', shortName: '또간집', color: '#000' }], appearances: [ap()], ...over,
});

describe('nearestPlaces', () => {
  it('기준점에서 가까운 순으로 limit 곳만', () => {
    const list = [place(1, 37.3), place(2, 37.01), place(3, 37.1)];
    expect(nearestPlaces(list, { lat: 37, lng: 127 }, 2).map((p) => p.id)).toEqual([2, 3]);
  });
});

describe('broadcastLine', () => {
  it('1등 회차가 있으면 그 회차를, 프로그램 짧은 이름 + 회차 + 지역으로', () => {
    const p = place(1, 37, {
      programs: [{ id: 'ttoganjip', shortName: '또간집', color: '#000' }, { id: 'baekban', shortName: '백반', color: '#000' }],
      appearances: [ap({ programId: 'baekban', programName: '백반기행', episodeNo: 92, region: '' }), ap({ rank: 1 })],
    });
    expect(headlineAppearance(p)?.rank).toBe(1);
    expect(broadcastLine(p)).toBe('또간집 EP.105 · 영월');
    expect(broadcastParts(p)).toEqual({ program: '또간집', color: '#000', episode: 'EP.105 · 영월' });
  });

  it('지역이 없으면 지역을 빼고, 0회는 미확인, 출연이 없으면 null', () => {
    expect(broadcastLine(place(1, 37, { appearances: [ap({ episodeNo: 0, region: '' })] }))).toBe('또간집 미확인');
    expect(broadcastLine(place(1, 37, { appearances: [] }))).toBeNull();
  });
});

describe('fitPoints', () => {
  it('내 위치를 맨 앞에, 그다음 가까운 가게 n 곳의 좌표', () => {
    const list = [place(1, 37.3), place(2, 37.01), place(3, 37.1)];
    expect(fitPoints({ lat: 37, lng: 127 }, list, 2)).toEqual([
      { lat: 37, lng: 127 }, { lat: 37.01, lng: 127 }, { lat: 37.1, lng: 127 },
    ]);
  });
});
