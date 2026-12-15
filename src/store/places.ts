import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { fetchPlaces, fetchPrograms, type Place, type Program } from '../api/places';
import { withProgramColors } from '../lib/programColors';

export const CACHE_KEY = 'matcast:places:v1';

type State = {
  places: Place[];
  programs: Program[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  /** 캐시를 먼저 보여 주고 서버에서 새로 받는다. 실패하면 캐시가 있을 때만 ready. */
  load: () => Promise<void>;
};

export const usePlacesStore = create<State>((set) => ({
  places: [],
  programs: [],
  status: 'idle',
  load: async () => {
    set({ status: 'loading' });
    let cached: Place[] | null = null;
    try {
      const raw = await AsyncStorage.getItem(CACHE_KEY);
      // 배지 색은 앱 색(lib/programColors)으로 — 예전 캐시도 같은 색으로 보이게 읽을 때도 바꾼다
      cached = raw ? withProgramColors(JSON.parse(raw) as Place[]) : null;
      if (cached) set({ places: cached, programs: programsFromPlaces(cached) });
    } catch {
      cached = null;
    }
    try {
      const places = withProgramColors(await fetchPlaces());
      set({ places, programs: programsFromPlaces(places), status: 'ready' });
      // 프로그램 목록은 없어도 지도는 돈다 — 실패하면 가게 뱃지에서 만든다
      fetchPrograms()
        .then((programs) => set({ programs }))
        .catch(() => set({ programs: programsFromPlaces(places) }));
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(places)).catch(() => {});
    } catch {
      set({ status: cached ? 'ready' : 'error' });
    }
  },
}));

/** /programs 를 못 받았을 때 가게 뱃지로 프로그램 목록을 만든다 */
export function programsFromPlaces(places: Place[]): Program[] {
  const seen = new Map<string, Program>();
  for (const p of places) {
    for (const a of p.appearances) if (!seen.has(a.programId)) seen.set(a.programId, { id: a.programId, name: a.programName });
  }
  return [...seen.values()];
}
