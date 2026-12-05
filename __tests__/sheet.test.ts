import { clampOffset, onPinTap, snapExpanded } from '../src/lib/sheet';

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

describe('핀 누르기', () => {
  it('처음 누르면 선택만(시트는 접힌 채)', () => expect(onPinTap(null, 7)).toEqual({ selectedId: 7, expand: false }));
  it('다른 가게를 누르면 그 가게로 바꾸고 접힌 채', () => expect(onPinTap(3, 7)).toEqual({ selectedId: 7, expand: false }));
  it('이미 고른 핀을 한 번 더 누르면 시트를 펼친다(가게 상세)', () => expect(onPinTap(7, 7)).toEqual({ selectedId: 7, expand: true }));
});
