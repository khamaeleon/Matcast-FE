import { create } from 'zustand';

import type { Review } from '../api/reviews';
import type { FormPhoto } from '../lib/reviewPhotos';

export type Draft = { body: string; photos: FormPhoto[] };

type State = {
  /** 후기를 쓰거나 고칠 때마다 오른다 — 열려 있는 가게 상세가 다시 받는다 */
  version: number;
  changed: () => void;
  /** 고치는 중인 후기(쓰기 화면으로 넘긴다) */
  editing: Review | null;
  edit: (review: Review | null) => void;
  /** 가게별로 쓰다 만 글과 고른 사진 — 앱을 끄기 전까지만 */
  drafts: Record<number, Draft>;
  setDraft: (placeId: number, draft: Draft) => void;
};

export const useReviewsStore = create<State>((set) => ({
  version: 0,
  changed: () => set((s) => ({ version: s.version + 1 })),
  editing: null,
  edit: (editing) => set({ editing }),
  drafts: {},
  setDraft: (placeId, draft) => set((s) => ({ drafts: { ...s.drafts, [placeId]: draft } })),
}));
