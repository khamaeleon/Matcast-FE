import { create } from 'zustand';

import { fetchPlacesText, fetchPrograms, type Place, type Program } from '../api/places';
import { readPlacesCache, writePlacesCache } from '../lib/placesCache';
import { withProgramColors } from '../lib/programColors';

type State = {
  places: Place[];
  programs: Program[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  /** 캐시를 먼저 보여 주고 서버에서 새로 받는다. 받은 것이 캐시와 같으면 화면(핀 4천 개)을 다시 만들지 않는다. 실패하면 캐시가 있을 때만 ready. */
  load: () => Promise<void>;
};

export const usePlacesStore = create<State>((set) => {
  /** 서버 응답 글자 → 화면. 배지 색은 앱 색(lib/programColors)으로 */
  const show = (text: string) => {
    const places = withProgramColors(JSON.parse(text) as Place[]);
    set({ places, programs: programsFromPlaces(places) });
  };
  return {
  places: [],
  programs: [],
  status: 'idle',
  load: async () => {
    set({ status: 'loading' });
    let cached: string | null = null;
    try {
      cached = await readPlacesCache();
      if (cached) show(cached);
    } catch {
      cached = null;
    }
    try {
      const text = await fetchPlacesText();
      if (text !== cached) show(text);
      set({ status: 'ready' });
      // 프로그램 목록은 없어도 지도는 돈다 — 실패하면 가게 뱃지에서 만든다
      fetchPrograms()
        .then((programs) => set({ programs }))
        .catch(() => {});
      if (text !== cached) await writePlacesCache(text).catch(() => {});
    } catch {
      set({ status: cached ? 'ready' : 'error' });
    }
  },
  };
});

/** /programs 를 못 받았을 때 가게 뱃지로 프로그램 목록을 만든다 */
export function programsFromPlaces(places: Place[]): Program[] {
  const seen = new Map<string, Program>();
  for (const p of places) {
    for (const a of p.appearances) if (!seen.has(a.programId)) seen.set(a.programId, { id: a.programId, name: a.programName });
  }
  return [...seen.values()];
}
