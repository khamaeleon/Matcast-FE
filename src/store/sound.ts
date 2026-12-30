import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

/** MY 탭 '시작 소리' — 앱을 켤 때 스플래시·소개 화면 소리를 낼지. 기기에만 저장, 기본은 켬 */
export const SOUND_KEY = 'matcast:splash-sound:v1';

type State = { on: boolean; hydrate: () => Promise<void>; setOn: (on: boolean) => Promise<void> };

export const useSoundStore = create<State>((set) => ({
  on: true,
  hydrate: async () => {
    const v = await AsyncStorage.getItem(SOUND_KEY).catch(() => null);
    set({ on: v !== '0' });
  },
  setOn: async (on) => {
    set({ on });
    await AsyncStorage.setItem(SOUND_KEY, on ? '1' : '0').catch(() => {});
  },
}));
