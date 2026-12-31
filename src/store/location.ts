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
export const useLocationStore = create<State>((set, get) => ({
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
      // 새 위치를 재는 데 몇 초 걸린다 — 방금(10분 안) 잰 것이 있으면 먼저 그 근처를 보여 준다
      if (!get().me) {
        const last = await Location.getLastKnownPositionAsync({ maxAge: 10 * 60_000, requiredAccuracy: 1000 }).catch(() => null);
        if (last) set({ me: { lat: last.coords.latitude, lng: last.coords.longitude } });
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const me = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      set({ me });
      return me;
    } catch {
      return get().me;
    }
  },
}));
