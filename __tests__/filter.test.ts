import { filterPlaces, sortPlaces } from '../src/lib/filter';
import { places } from '../__fixtures__/places';

const 신당 = { lat: 37.5660, lng: 127.0200 };

describe('filterPlaces', () => {
  it('검색어는 가게명·지역·메뉴·주소에서 찾는다(공백·대소문자 무시)', () => {
    expect(filterPlaces(places, { query: '곱 창' }).map((p) => p.id)).toEqual([1]);
    expect(filterPlaces(places, { query: '영월' }).map((p) => p.id)).toEqual([2]);
    expect(filterPlaces(places, { query: '훠궈' }).map((p) => p.id)).toEqual([3]);
  });
  it('프로그램을 고르면 그 프로그램에 나온 가게만', () => {
    expect(filterPlaces(places, { programId: 'test2' }).map((p) => p.id)).toEqual([3]);
    expect(filterPlaces(places, { programId: null }).length).toBe(3);
  });
  it('반경은 내 위치를 알 때만 적용된다', () => {
    expect(filterPlaces(places, { radiusM: 1000, me: 신당 }).map((p) => p.id).sort()).toEqual([1, 3]);
    expect(filterPlaces(places, { radiusM: 1000, me: null }).length).toBe(3);
  });
});

describe('sortPlaces', () => {
  it('가까운 순(위치 모르면 원래 순서)', () => {
    expect(sortPlaces(places, 'distance', 신당).map((p) => p.id)).toEqual([1, 3, 2]);
    expect(sortPlaces(places, 'distance', null).map((p) => p.id)).toEqual([1, 2, 3]);
  });
  it('최신 회차 순', () => {
    expect(sortPlaces(places, 'recent', null).map((p) => p.id)).toEqual([1, 3, 2]);
  });
});
