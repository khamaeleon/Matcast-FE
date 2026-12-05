import { router } from 'expo-router';

/** 가게 상세로 이동 (Link asChild 대신 — 일부 화면에서 Slot 렌더 오류가 나서 직접 이동) */
export const openPlace = (id: number) => router.push({ pathname: '/place/[id]', params: { id: String(id) } });
