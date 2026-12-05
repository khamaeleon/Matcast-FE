import { router } from 'expo-router';

import { useMapFocusStore } from '../store/mapFocus';

/** 가게 상세로 이동 (Link asChild 대신 — 일부 화면에서 Slot 렌더 오류가 나서 직접 이동) */
export const openPlace = (id: number) => router.push({ pathname: '/place/[id]', params: { id: String(id) } });

/** 지도 탭으로 가서 그 가게를 확대하고 선택한 상태로 보여 준다 */
export const showOnMap = (id: number) => {
  useMapFocusStore.getState().focus(id);
  router.navigate('/');
};
