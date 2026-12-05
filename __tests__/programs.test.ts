import { programInfo } from '../src/lib/programs';
import { places } from '../__fixtures__/places';

it('가게 뱃지에서 프로그램별 색·짧은 이름·가게 수를 모은다', () => {
  const m = programInfo(places);
  expect(m.get('ttoganjip')).toEqual({ color: '#FF6B3D', shortName: '또간집', count: 3 });
  expect(m.get('test2')).toEqual({ color: '#3366FF', shortName: '테스트', count: 1 });
  expect(m.get('none')).toBeUndefined();
});
