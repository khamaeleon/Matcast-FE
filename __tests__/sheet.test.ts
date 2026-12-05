import { clampOffset, snapExpanded } from '../src/lib/sheet';

// offset: 시트가 접힌 위치에서 위로 올라간 거리(px). 0 = 접힘, range = 펼침
describe('snapExpanded', () => {
  it('빠르게 위로 튕기면 펼침, 아래로 튕기면 접힘', () => {
    expect(snapExpanded({ offset: 40, velocityY: -0.8, range: 600 })).toBe(true);
    expect(snapExpanded({ offset: 560, velocityY: 0.8, range: 600 })).toBe(false);
  });
  it('천천히 놓으면 절반을 넘었는지로', () => {
    expect(snapExpanded({ offset: 320, velocityY: 0, range: 600 })).toBe(true);
    expect(snapExpanded({ offset: 250, velocityY: 0.1, range: 600 })).toBe(false);
  });
});

it('끄는 범위는 0~range', () => {
  expect(clampOffset(-30, 600)).toBe(0);
  expect(clampOffset(700, 600)).toBe(600);
  expect(clampOffset(123, 600)).toBe(123);
});
