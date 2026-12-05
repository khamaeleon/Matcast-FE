import { directionsUrl, episodeLabel, episodeNo, fallbackDirectionsUrl, videoUrl, winnerPrograms } from '../src/lib/links';
import type { Place } from '../src/api/places';

const place = (kakaoPlaceId: string | null): Place => ({
  id: 1, name: '목포회관 곱창', address: '서울 중구', lat: 37.56, lng: 127.01, phone: null, kakaoPlaceId,
  programs: [], appearances: [],
});

it('영상 주소', () => expect(videoUrl('yCQxgkJXI5E')).toBe('https://www.youtube.com/watch?v=yCQxgkJXI5E'));
it('카카오 장소 id 가 있으면 카카오맵 장소 페이지', () =>
  expect(directionsUrl(place('12345'))).toBe('kakaomap://place?id=12345'));
it('없으면 geo: 좌표 + 이름(인코딩)', () =>
  expect(directionsUrl(place(null))).toBe('geo:37.56,127.01?q=%EB%AA%A9%ED%8F%AC%ED%9A%8C%EA%B4%80%20%EA%B3%B1%EC%B0%BD'));
it('대체 주소는 항상 geo:', () => expect(fallbackDirectionsUrl(place('12345'))).toMatch(/^geo:37\.56,127\.01\?q=/));

import { categoryLabel, kakaoPlaceUrl } from '../src/lib/links';

it('업종 분류는 마지막 단계만 짧게(쉼표는 ·)', () => {
  expect(categoryLabel('음식점 > 한식 > 육류,고기 > 곱창,막창')).toBe('곱창·막창');
  expect(categoryLabel(null)).toBeNull();
  expect(categoryLabel(undefined)).toBeNull();
});
it('카카오맵 장소 페이지: 서버 값이 있으면 그것, 없으면 장소 id 로', () => {
  expect(kakaoPlaceUrl({ ...place('9'), kakaoUrl: 'https://place.map.kakao.com/9' })).toBe('https://place.map.kakao.com/9');
  expect(kakaoPlaceUrl(place('12345'))).toBe('https://place.map.kakao.com/12345');
  expect(kakaoPlaceUrl(place(null))).toBeNull();
});

describe('회차 표시', () => {
  it('회차 번호와 지역', () => expect(episodeLabel({ episodeNo: 112, region: '신당' })).toBe('EP.112 신당'));
  it('0회는 회차 정보가 없는 묶음', () => expect(episodeLabel({ episodeNo: 0, region: '회차 미확인' })).toBe('회차 미확인'));
  it('짧게: 번호만', () => {
    expect(episodeNo({ episodeNo: 7 })).toBe('EP.7');
    expect(episodeNo({ episodeNo: 0 })).toBe('미확인');
  });
});

it('1등으로 나온 프로그램만(뱃지 꼭지용)', () => {
  const app = (programId: string, rank: number | null) => ({ programId, programName: '', episodeNo: 1, episodeTitle: '', region: '', videoId: null, rank, menu: null });
  expect(winnerPrograms({ ...place(null), appearances: [app('ttoganjip', 1), app('ttoganjip', 1), app('tasty_guys', null)] })).toEqual(['ttoganjip']);
});
