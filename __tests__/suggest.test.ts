import type { Place } from '../src/api/places';
import { buildSuggestIndex, matchRange, menuWords, suggest } from '../src/lib/suggest';

const ap = (region: string, menu: string | null) => ({
  programId: 'x', programName: 'X', episodeNo: 1, episodeTitle: '', region, videoId: null, rank: null, menu,
});
const mk = (id: number, name: string, region: string, menu: string | null, category?: string): Place => ({
  id, name, address: null, lat: 37, lng: 127, phone: null, kakaoPlaceId: null, category,
  programs: [{ id: 'x', shortName: 'X', color: '#000' }], appearances: [ap(region, menu)],
});
const P = [
  mk(1, '떡볶이 명가', '서울 중구', '떡볶이', '음식점 > 분식'),
  mk(2, '신당 떡볶이 골목집', '서울 중구', '즉석떡볶이(치즈)'),
  mk(3, '명동교자', '서울 중구', '칼국수·만두'),
  mk(4, '부산 국밥', '부산', '돼지국밥'),
];
const idx = buildSuggestIndex(P);

it('메뉴 글을 고를 만한 낱말로 나눈다', () => {
  expect(menuWords('단종 수라상(어수리나물솥밥)')).toEqual(['단종 수라상', '어수리나물솥밥']);
  expect(menuWords('칼국수·만두')).toEqual(['칼국수', '만두']);
});

it('가게는 검색어로 시작하는 것부터, 지역·메뉴는 가게 수와 함께', () => {
  expect(suggest(idx, '떡볶')).toEqual([
    { kind: 'place', label: '떡볶이 명가', meta: '분식 · 서울 중구', placeId: 1 },
    { kind: 'place', label: '신당 떡볶이 골목집', meta: '서울 중구', placeId: 2 },
    { kind: 'menu', label: '떡볶이', meta: '1곳', placeId: undefined },
    { kind: 'menu', label: '즉석떡볶이', meta: '1곳', placeId: undefined },
  ]);
});

it('지역은 그 지역에 나온 가게 수가 많은 것부터', () => {
  expect(suggest(idx, '서울').filter((s) => s.kind === 'region')).toEqual([
    { kind: 'region', label: '서울 중구', meta: '3곳', placeId: undefined },
  ]);
});

it('띄어쓰기는 무시하고 찾고, 빈 검색어는 후보 없음', () => {
  expect(suggest(idx, '명동 교자')[0]?.label).toBe('명동교자');
  expect(suggest(idx, '  ')).toEqual([]);
});

it('굵게 보일 부분', () => {
  expect(matchRange('신당 떡볶이 골목집', '떡볶')).toEqual([3, 5]);
  expect(matchRange('명동교자', '명동 교자')).toBeNull();
});
