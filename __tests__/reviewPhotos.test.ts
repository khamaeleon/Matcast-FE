import { addPicked, base64Bytes, centerSquare, fit, PHOTOS_MAX } from '../src/lib/reviewPhotos';

it('긴 변을 맞춰 줄이고, 작은 사진은 키우지 않는다', () => {
  expect(fit(4000, 3000, 1200)).toEqual({ width: 1200, height: 900 });
  expect(fit(3000, 4000, 1200)).toEqual({ width: 900, height: 1200 });
  expect(fit(800, 600, 1200)).toEqual({ width: 800, height: 600 });
  expect(fit(10000, 2, 1200)).toEqual({ width: 1200, height: 1 });
});

it('목록용 사진은 가운데 정사각형', () => {
  expect(centerSquare(1200, 900)).toEqual({ originX: 150, originY: 0, width: 900, height: 900 });
  expect(centerSquare(901, 1200)).toEqual({ originX: 0, originY: 149, width: 901, height: 901 });
});

it('base64 를 푼 크기', () => {
  for (const n of [1, 2, 3, 100]) expect(base64Bytes(Buffer.alloc(n).toString('base64'))).toBe(n);
});

it('사진 더하기: 같은 사진은 한 번만, 최대 장수까지만, 이미 올린 사진은 그대로', () => {
  const saved = { id: 'k', saved: { key: 'k', url: '/u', thumbUrl: '/t' } };
  expect(addPicked([saved], ['a', 'a', 'b'])).toEqual([saved, { id: 'a', uri: 'a' }, { id: 'b', uri: 'b' }]);
  expect(addPicked([], ['1', '2', '3', '4', '5', '6'])).toHaveLength(PHOTOS_MAX);
});
