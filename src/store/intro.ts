import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { isPreview } from '../lib/preview';

/** 첫 실행 소개 화면을 봤는지(기기에 저장). null = 아직 읽는 중 */
export const INTRO_KEY = 'matcast:intro:v1';

type State = { seen: boolean | null; hydrate: () => Promise<void>; finish: () => Promise<void> };

export const useIntroStore = create<State>((set) => ({
  seen: null,
  hydrate: async () => {
    if (isPreview) return set({ seen: true });
    const v = await AsyncStorage.getItem(INTRO_KEY).catch(() => null);
    set({ seen: v === '1' });
  },
  finish: async () => {
    set({ seen: true });
    await AsyncStorage.setItem(INTRO_KEY, '1').catch(() => {});
  },
}));
