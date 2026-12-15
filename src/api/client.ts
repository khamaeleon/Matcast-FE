import { Platform } from 'react-native';

/**
 * Matcast-BE API 클라이언트.
 * 주소는 빌드 시 EXPO_PUBLIC_API_URL 로 넣는다(.env). 예: https://matcast.api.adpilot.co.kr
 * 웹 버전(https://matcast.adpilot.co.kr)도 이 주소의 API 를 부른다(서버가 CORS 허용). 웹을 API 서버와 같은 도메인 아래에 둘 때만
 * EXPO_PUBLIC_WEB_SAME_ORIGIN=1 로 빌드하면 지금 페이지의 서버를 쓴다.
 * 로컬 웹(npm run web)은 EXPO_PUBLIC_WEB_API_URL(로컬 프록시)을 쓴다 — .env 에 없는 이름이라 .env 의 운영 주소에 가려지지 않는다.
 */
const web = Platform.OS === 'web' && typeof window !== 'undefined';
const sameOrigin = web && process.env.EXPO_PUBLIC_WEB_SAME_ORIGIN === '1';
const webApi = web ? (process.env.EXPO_PUBLIC_WEB_API_URL ?? '').trim() : '';
export const API_URL = (sameOrigin ? window.location.origin : webApi || (process.env.EXPO_PUBLIC_API_URL ?? '')).trim().replace(/\/+$/, '');
export const isApiConfigured = API_URL !== '';

const TIMEOUT_MS = 8000;

export class ApiError extends Error {}

export async function apiGet<T>(path: string): Promise<T> {
  if (!isApiConfigured) throw new ApiError('서버 주소가 설정되지 않았어요');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${API_URL}${path}`, { signal: controller.signal });
    if (!res.ok) throw new ApiError(`서버 오류 (HTTP ${res.status})`);
    return (await res.json()) as T;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError('서버에 연결하지 못했어요');
  } finally {
    clearTimeout(timer);
  }
}
