/**
 * Matcast-BE API 클라이언트.
 * 주소는 빌드 시 EXPO_PUBLIC_API_URL 로 넣는다(.env). 예: https://matcast.api.adpilot.co.kr
 */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/+$/, '');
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
