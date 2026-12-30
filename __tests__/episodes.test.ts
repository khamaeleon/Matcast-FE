import { episodeRows, episodesOf, episodeTitle, programSummaries } from '../src/lib/episodes';
import { places } from '../__fixtures__/places';

it('프로그램의 회차를 최신순으로, 가게 수와 1등 가게를 함께', () => {
  expect(episodesOf(places, 'ttoganjip')).toEqual([
    { programId: 'ttoganjip', episodeNo: 112, region: '신당', episodeTitle: '신당 편', videoId: 'v112', placeIds: [1, 3], winner: null },
    { programId: 'ttoganjip', episodeNo: 105, region: '영월', episodeTitle: '영월 편', videoId: 'v105', placeIds: [2], winner: '박가네' },
  ]);
});

it('프로그램 카드: 이름·짧은 이름(배지용)·색·가게 수(등록 순서 유지)', () => {
  const programs = [{ id: 'ttoganjip', name: '또간집' }, { id: 'test2', name: '테스트방송' }];
  expect(programSummaries(programs, places)).toEqual([
    { id: 'ttoganjip', name: '또간집', shortName: '또간집', color: '#FF6B3D', placeCount: 3, episodeCount: 2 },
    { id: 'test2', name: '테스트방송', shortName: '테스트', color: '#3366FF', placeCount: 1, episodeCount: 1 },
  ]);
});

it('회차 줄: 번호와 지역, 회차를 모르는 묶음은 번호 없이', () => {
  expect(episodeTitle({ episodeNo: 105, region: '영월', episodeTitle: '영월 편' })).toEqual({ no: '105화', title: '영월' });
  expect(episodeTitle({ episodeNo: 7, region: '', episodeTitle: '제목' })).toEqual({ no: '7화', title: '제목' });
  expect(episodeTitle({ episodeNo: 0, region: '회차 미확인', episodeTitle: '' })).toEqual({ no: null, title: '회차를 모르는 가게' });
});

it('펼친 회차 바로 아래에 그 회차 가게가 이어지고 마지막 줄을 표시한다', () => {
  const eps = episodesOf(places, 'ttoganjip');
  expect(episodeRows(eps, null).map((r) => r.key)).toEqual(['e112', 'e105']);
  expect(episodeRows(eps, 112).map((r) => [r.key, r.kind === 'place' && r.last])).toEqual([['e112', false], ['p1', false], ['p3', true], ['e105', false]]);
});
