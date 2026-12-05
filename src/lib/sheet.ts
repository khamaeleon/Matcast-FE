/** 끌어올리는 시트의 위치 계산 (순수 함수). offset = 접힌 위치에서 위로 올라간 거리, 0 ~ range */

const FLICK = 0.5; // px/ms — 이보다 빠르게 튕기면 방향대로

export function snapExpanded({ offset, velocityY, range }: { offset: number; velocityY: number; range: number }): boolean {
  if (velocityY < -FLICK) return true;
  if (velocityY > FLICK) return false;
  return offset > range / 2;
}

export const clampOffset = (offset: number, range: number) => Math.min(Math.max(offset, 0), range);

/** 지도 핀을 눌렀을 때: 처음(또는 다른 가게)은 선택만, 이미 고른 핀을 다시 누르면 시트를 펼친다 */
export const onPinTap = (selectedId: number | null, tappedId: number) => ({
  selectedId: tappedId,
  expand: selectedId === tappedId,
});
