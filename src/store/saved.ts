import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

/** 기기에만 남는 개인 기록: 가고 싶은 곳(saved), 가봤어요(visited), 지도 기본 반경 */
export const SAVED_KEY = 'matcast:saved:v1';
export const RADIUS_OPTIONS = [500, 1000, 3000, 10000] as const;

type Persisted = { saved: number[]; visited: number[]; radiusM: number };
type State = Persisted & {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  toggle: (list: 'saved' | 'visited', placeId: number) => Promise<void>;
  setRadius: (m: number) => Promise<void>;
};

const DEFAULTS: Persisted = { saved: [], visited: [], radiusM: 1000 };
const isIds = (v: unknown): v is number[] => Array.isArray(v) && v.every((x) => typeof x === 'number');

export const useSavedStore = create<State>((set, get) => {
  const persist = async () => {
    const { saved, visited, radiusM } = get();
    await AsyncStorage.setItem(SAVED_KEY, JSON.stringify({ saved, visited, radiusM })).catch(() => {});
  };
  return {
    ...DEFAULTS,
    hydrated: false,
    hydrate: async () => {
      let data = DEFAULTS;
      try {
        const raw = await AsyncStorage.getItem(SAVED_KEY);
        const v = raw ? JSON.parse(raw) : null;
        if (v && isIds(v.saved) && isIds(v.visited) && typeof v.radiusM === 'number') data = v;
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
    setRadius: async (m) => {
      set({ radiusM: m });
      await persist();
    },
  };
});
