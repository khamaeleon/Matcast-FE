import { contrast, readableOn } from '../src/lib/color';

it('명도 대비: 흰색과 검정은 21, 같은 색은 1', () => {
  expect(Math.round(contrast('#FFFFFF', '#000000'))).toBe(21);
  expect(contrast('#2F6FEB', '#2F6FEB')).toBe(1);
});

it('흰 바탕에서 흐린 색만 진하게, 이미 진한 색은 그대로', () => {
  expect(contrast(readableOn('#FF6B3D'), '#FFFFFF')).toBeGreaterThanOrEqual(4);
  expect(readableOn('#991B1B')).toBe('#991B1B');
  expect(readableOn('없는색')).toBe('없는색');
});
