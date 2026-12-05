import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

/** 기기에만 남는 개인 기록: 가고 싶은 곳(saved), 가봤어요(visited) */
export const SAVED_KEY = 'matcast:saved:v1';

type Persisted = { saved: number[]; visited: number[] };
type State = Persisted & {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  toggle: (list: 'saved' | 'visited', placeId: number) => Promise<void>;
};

const DEFAULTS: Persisted = { saved: [], visited: [] };
const isIds = (v: unknown): v is number[] => Array.isArray(v) && v.every((x) => typeof x === 'number');

export const useSavedStore = create<State>((set, get) => {
  const persist = async () => {
    const { saved, visited } = get();
    await AsyncStorage.setItem(SAVED_KEY, JSON.stringify({ saved, visited })).catch(() => {});
  };
  return {
    ...DEFAULTS,
    hydrated: false,
    hydrate: async () => {
      let data = DEFAULTS;
      try {
        const raw = await AsyncStorage.getItem(SAVED_KEY);
        const v = raw ? JSON.parse(raw) : null;
        // 예전 버전은 radiusM(검색 반경)도 저장했다 — 이제 쓰지 않으니 저장·방문 기록만 읽는다
        if (v && isIds(v.saved) && isIds(v.visited)) data = { saved: v.saved, visited: v.visited };
      } catch {
        data = DEFAULTS;
      }
      set({ ...data, hydrated: true });
    },
    toggle: async (list, id) => {
      const cur = get()[list];
      set({ [list]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] } as Pick<Persisted, typeof list>);
      await persist();
    },
  };
});
