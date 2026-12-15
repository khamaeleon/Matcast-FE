import { parsePreview } from '../src/lib/preview';

test('어드민 미리보기는 ?preview=1 일 때만', () => {
  expect(parsePreview('?preview=1')).toBe(true);
  expect(parsePreview('?x=2&preview=1')).toBe(true);
  expect(parsePreview('')).toBe(false);
  expect(parsePreview('?preview=0')).toBe(false);
});
