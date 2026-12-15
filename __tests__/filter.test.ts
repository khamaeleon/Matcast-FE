import { filterPlaces, sortPlaces, relaxSuggestions, ro } from '../src/lib/filter';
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

describe('relaxSuggestions — 결과가 없을 때 풀 조건과 그때 나오는 수', () => {
  const ap = (region: string, menu: string | null = null) => ({
    programId: 'x', programName: 'X', episodeNo: 1, episodeTitle: '', region, videoId: null, rank: null, menu,
  });
  const mk = (id: number, name: string, programId: string, region = '서울'): import('../src/api/places').Place => ({
    id, name, address: null, lat: 37, lng: 127, phone: null, kakaoPlaceId: null,
    programs: [{ id: programId, shortName: programId, color: '#000' }], appearances: [ap(region)],
  });
  const P = [mk(1, '떡볶이 명가', 'tt'), mk(2, '강남 떡볶이', 'bb', '강남'), mk(3, '국밥집', 'tt')];

  it('채널을 빼면 나오는 수, 검색어를 지우면 나오는 수 — 검색어를 살리는 쪽이 먼저', () => {
    expect(relaxSuggestions(P, { query: '강남', programId: 'tt' }, '또간집')).toEqual([
      { label: '‘또간집’ 말고 전체 채널', filter: { query: '강남', programId: null }, count: 1 },
      { label: '검색어 지우고 ‘또간집’ 전체', filter: { query: '', programId: 'tt' }, count: 2 },
    ]);
  });

  it('검색어 끝을 줄여서 나오면 그 검색어를, 여러 단어면 단어 하나씩', () => {
    expect(relaxSuggestions(P, { query: '떡볶이집' }).map((r) => r.label)).toEqual(['‘떡볶이’로 검색', '검색어 지우기']);
    expect(relaxSuggestions(P, { query: '국밥 순대' }).map((r) => [r.label, r.count])).toEqual([
      ['‘국밥’만 검색', 1], ['검색어 지우기', 3],
    ]);
  });

  it('조사는 받침을 보고 로/으로', () => {
    expect(ro('떡볶이')).toBe('로');
    expect(ro('국밥')).toBe('으로');
    expect(ro('냉면집')).toBe('으로');
    expect(ro('서울')).toBe('로');
  });

  it('어느 하나를 빼도 안 나오면 모두 풀기', () => {
    const one = [mk(1, '국밥집', 'tt')];
    expect(relaxSuggestions(one, { query: '피자', programId: 'bb' }, '백반')).toEqual([
      { label: '조건 모두 풀기', filter: { query: '', programId: null }, count: 1 },
    ]);
  });
});
