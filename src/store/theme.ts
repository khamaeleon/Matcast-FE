import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

/** MY 탭에서 고르는 테마 색(강조색). 바탕은 늘 흰색이고 버튼·탭·링크 색만 바뀐다. 기기에만 저장. */
export const THEME_KEY = 'matcast:theme:v1';

export const ACCENTS = {
  orange: { label: '주황', accent: '#C2410C', accentSoft: '#FFF1EB' },
  red: { label: '빨강', accent: '#DC2626', accentSoft: '#FEF0F0' },
  green: { label: '초록', accent: '#15803D', accentSoft: '#ECFBF1' },
  blue: { label: '파랑', accent: '#2563EB', accentSoft: '#EEF3FF' },
  purple: { label: '보라', accent: '#7C3AED', accentSoft: '#F4EEFF' },
  black: { label: '검정', accent: '#14161F', accentSoft: '#F2F3F5' },
} as const;
export type AccentKey = keyof typeof ACCENTS;
const isAccent = (v: unknown): v is AccentKey => typeof v === 'string' && v in ACCENTS;

type State = { accent: AccentKey; hydrate: () => Promise<void>; setAccent: (a: AccentKey) => Promise<void> };

export const useThemeStore = create<State>((set) => ({
  accent: 'orange',
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(THEME_KEY);
      const v = raw ? JSON.parse(raw) : null;
      set({ accent: isAccent(v?.accent) ? v.accent : 'orange' });
    } catch {
      set({ accent: 'orange' });
    }
  },
  setAccent: async (accent) => {
    set({ accent });
    await AsyncStorage.setItem(THEME_KEY, JSON.stringify({ accent })).catch(() => {});
  },
}));
