import { create } from 'zustand';

type State = {
  /** 지도 탭에 보여 달라는 가게. seq 로 같은 가게를 다시 눌러도 새 요청으로 본다 */
  request: { id: number; seq: number } | null;
  focus: (id: number) => void;
};

let seq = 0;

/** 목록 → 지도: 고른 가게를 지도 탭에서 확대·선택해 보여 달라는 요청 */
export const useMapFocusStore = create<State>((set) => ({
  request: null,
  focus: (id) => set({ request: { id, seq: ++seq } }),
}));
