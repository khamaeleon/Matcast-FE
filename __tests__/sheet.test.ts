import { isBodyDrag, nextStop, onPinTap, projectSnap, rubberBand } from '../src/lib/sheet';

const STOPS = [0, 400, 800]; // 숨김, 절반, 전체 (보이는 높이)

describe('projectSnap', () => {
  it('천천히 놓으면 가장 가까운 높이', () => {
    expect(projectSnap(STOPS, 150, 0)).toBe(0);
    expect(projectSnap(STOPS, 380, 0)).toBe(1);
    expect(projectSnap(STOPS, 700, 0)).toBe(2);
  });
  it('던지면 0.2초 뒤 위치를 내다본다 — 절반 근처에서 위로 빠르게 던지면 전체로', () => {
    expect(projectSnap(STOPS, 450, 1500)).toBe(2); // 450 + 300 = 750
    expect(projectSnap(STOPS, 450, -1500)).toBe(0); // 450 - 300 = 150
  });
});

it('끝을 넘겨 끌면 4분의 1만 따라온다', () => {
  expect(rubberBand(900, 0, 800)).toBe(825);
  expect(rubberBand(-40, 0, 800)).toBe(-10);
  expect(rubberBand(500, 0, 800)).toBe(500);
});

it('손잡이를 누르면 한 단계씩, 맨 위에서는 숨김으로', () => {
  expect(nextStop(0, 3)).toBe(1);
  expect(nextStop(1, 3)).toBe(2);
  expect(nextStop(2, 3)).toBe(0);
});

describe('핀 누르기', () => {
  it('처음 누르면 선택만', () => expect(onPinTap(null, 7)).toEqual({ selectedId: 7, expand: false }));
  it('다른 가게를 누르면 그 가게로 바꾸기만', () => expect(onPinTap(3, 7)).toEqual({ selectedId: 7, expand: false }));
  it('이미 고른 핀을 한 번 더 누르면 시트를 연다', () => expect(onPinTap(7, 7)).toEqual({ selectedId: 7, expand: true }));
});

describe('시트 내용을 끌기', () => {
  it('위아래로 끌면 시트가 움직인다', () => {
    expect(isBodyDrag({ dx: 3, dy: -20 })).toBe(true);
    expect(isBodyDrag({ dx: -5, dy: 20 })).toBe(true);
  });
  it('살짝 떨린 누르기와 옆으로 넘기는 사진은 시트가 가져가지 않는다', () => {
    expect(isBodyDrag({ dx: 0, dy: -4 })).toBe(false);
    expect(isBodyDrag({ dx: 30, dy: -12 })).toBe(false);
  });
});
