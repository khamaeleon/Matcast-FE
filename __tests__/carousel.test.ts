import type { Place } from '../src/api/places';
import { broadcastPill, fitPoints, headlineAppearance, nearestPlaces, placeLine } from '../src/lib/carousel';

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

describe('방송 배지와 카드 한 줄', () => {
  it('1등 회차가 있으면 그 회차를, 프로그램 짧은 이름 + 회차 + 순위로', () => {
    const p = place(1, 37, {
      programs: [{ id: 'ttoganjip', shortName: '또간집', color: '#000' }, { id: 'baekban', shortName: '백반', color: '#000' }],
      appearances: [ap({ programId: 'baekban', programName: '백반기행', episodeNo: 92, region: '' }), ap({ rank: 1, menu: '솥밥' })],
    });
    expect(headlineAppearance(p)?.rank).toBe(1);
    expect(broadcastPill(p)).toBe('또간집 105화 1등');
    expect(placeLine(p)).toBe('영월, 솥밥');
  });

  it('0회는 프로그램 이름만, 출연이 없으면 null', () => {
    expect(broadcastPill(place(1, 37, { appearances: [ap({ episodeNo: 0, region: '' })] }))).toBe('또간집');
    expect(broadcastPill(place(1, 37, { appearances: [] }))).toBeNull();
  });

  it('지역·메뉴가 없으면 업종, 그것도 없으면 주소', () => {
    const none = [ap({ region: '회차 미확인' })];
    expect(placeLine(place(1, 37, { appearances: none, category: '음식점 > 한식 > 곰탕' }))).toBe('곰탕');
    expect(placeLine(place(1, 37, { appearances: none, address: '서울 중구' }))).toBe('서울 중구');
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
