import * as Location from 'expo-location';
import { create } from 'zustand';

import type { LatLng } from '../lib/geo';

type State = {
  me: LatLng | null;
  /** granted: 허용 · denied: 거부(다시 물을 수 있음) · blocked: 설정에서만 바꿀 수 있음 · unknown: 아직 */
  permission: 'unknown' | 'granted' | 'denied' | 'blocked';
  locate: () => Promise<LatLng | null>;
};

/** 내 위치 — 지도·목록·상세가 함께 쓴다 */
export const useLocationStore = create<State>((set) => ({
  me: null,
  permission: 'unknown',
  locate: async () => {
    try {
      const { granted, canAskAgain } = await Location.requestForegroundPermissionsAsync();
      if (!granted) {
        set({ permission: canAskAgain ? 'denied' : 'blocked' });
        return null;
      }
      set({ permission: 'granted' });
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const me = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      set({ me });
      return me;
    } catch {
      return null;
    }
  },
}));
