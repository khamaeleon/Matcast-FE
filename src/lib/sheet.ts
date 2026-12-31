/**
 * 세 높이에 멈추는 바텀 시트의 위치 계산 (순수 함수).
 * 동작 기준: Lucian UX/UI Prompt #336 '세 높이에 멈추는 바텀 시트'(MIT, https://lucianlabs.dev/uxui-prompt/#336)
 * 위치는 '보이는 높이'(px, 0 = 숨김)로 다룬다. stops 는 멈추는 높이들, 작은 것부터 (예: [0, 절반, 전체]).
 */

/** 놓는 순간의 속도로 이만큼(초) 뒤의 위치를 내다보고 가장 가까운 높이를 고른다 */
export const PROJECT_SECONDS = 0.2;
/** 양 끝을 넘겨 끌면 손이 움직인 만큼의 이 비율만 따라온다(고무줄) */
export const RUBBER = 0.25;
/** 스프링 — 감쇠가 조금 모자라 목표를 살짝 넘었다 돌아온다 */
export const SPRING = { stiffness: 320, damping: 25, mass: 1 } as const;

/** velocityUp: 위로 올라가는 속도(px/s, 아래로면 음수) */
export function projectSnap(stops: number[], visible: number, velocityUp: number): number {
  const proj = visible + velocityUp * PROJECT_SECONDS;
  let best = 0;
  stops.forEach((s, i) => {
    if (Math.abs(s - proj) < Math.abs(stops[best] - proj)) best = i;
  });
  return best;
}

/** 끄는 중 위치: min~max 안은 그대로, 넘으면 RUBBER 만큼만 */
export function rubberBand(v: number, min: number, max: number): number {
  if (v > max) return max + (v - max) * RUBBER;
  if (v < min) return min - (min - v) * RUBBER;
  return v;
}

/** 손잡이를 누르면 한 단계 위로, 맨 위에서는 처음(숨김)으로 */
export const nextStop = (index: number, count: number) => (index >= count - 1 ? 0 : index + 1);

/** 지도 핀을 눌렀을 때: 처음(또는 다른 가게)은 선택만, 이미 고른 핀을 다시 누르면 시트를 연다 */
export const onPinTap = (selectedId: number | null, tappedId: number) => ({
  selectedId: tappedId,
  expand: selectedId === tappedId,
});

/** 시트 내용 위의 손짓이 시트를 끄는 것인지 — 위아래로 끌 때만. 살짝 떨린 누르기와 옆으로 넘기는 사진은 뺀다 */
export const isBodyDrag = ({ dx, dy }: { dx: number; dy: number }) => Math.abs(dy) > 6 && Math.abs(dy) > Math.abs(dx);
