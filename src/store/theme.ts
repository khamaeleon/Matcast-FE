import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

/** MY 탭에서 고르는 테마: 화이트 / 다크. 기기에만 저장. (기기의 다크 모드 설정과는 따로) */
export const THEME_KEY = 'matcast:theme:v1';

export const THEME_MODES = { white: '화이트', dark: '다크' } as const;
export type ThemeMode = keyof typeof THEME_MODES;
const isMode = (v: unknown): v is ThemeMode => v === 'white' || v === 'dark';

type State = { mode: ThemeMode; hydrate: () => Promise<void>; setMode: (m: ThemeMode) => Promise<void> };

export const useThemeStore = create<State>((set) => ({
  mode: 'white',
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(THEME_KEY);
      const v = raw ? JSON.parse(raw) : null;
      // 예전 버전은 강조색({accent})을 저장했다 — 그 값은 버리고 화이트로
      set({ mode: isMode(v?.mode) ? v.mode : 'white' });
    } catch {
      set({ mode: 'white' });
    }
  },
  setMode: async (mode) => {
    set({ mode });
    await AsyncStorage.setItem(THEME_KEY, JSON.stringify({ mode })).catch(() => {});
  },
}));
