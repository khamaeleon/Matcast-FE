import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { fetchPlaces, type Place } from '../api/places';

export const CACHE_KEY = 'matcast:places:v1';

type State = {
  places: Place[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  /** 캐시를 먼저 보여 주고 서버에서 새로 받는다. 실패하면 캐시가 있을 때만 ready. */
  load: () => Promise<void>;
};

export const usePlacesStore = create<State>((set) => ({
  places: [],
  status: 'idle',
  load: async () => {
    set({ status: 'loading' });
    let cached: Place[] | null = null;
    try {
      const raw = await AsyncStorage.getItem(CACHE_KEY);
      cached = raw ? (JSON.parse(raw) as Place[]) : null;
      if (cached) set({ places: cached });
    } catch {
      cached = null;
    }
    try {
      const places = await fetchPlaces();
      set({ places, status: 'ready' });
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(places)).catch(() => {});
    } catch {
      set({ status: cached ? 'ready' : 'error' });
    }
  },
}));
