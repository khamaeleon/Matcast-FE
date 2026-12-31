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
/** 개인정보처리방침 페이지(서버) */
export const PRIVACY_URL = `${API_URL}/privacy`;
export const isApiConfigured = API_URL !== '';

const TIMEOUT_MS = 8000;

export class ApiError extends Error {
  /** HTTP 상태(연결하지 못했으면 0) */
  constructor(message: string, readonly status = 0) { super(message); }
}

export const apiGet = <T>(path: string, token?: string | null) => request<T>('GET', path, { token });

/** 서버가 준 이유(error)를 그대로 메시지로 쓴다 */
export async function request<T>(method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string, { token, body, text, timeout = TIMEOUT_MS }: { token?: string | null; body?: object; /** 풀지 않은 글자 그대로 */ text?: boolean; timeout?: number } = {}): Promise<T> {
  if (!isApiConfigured) throw new ApiError('서버 주소가 설정되지 않았어요');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      signal: controller.signal,
      headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const { error } = (await res.json().catch(() => ({}))) as { error?: unknown };
      throw new ApiError(typeof error === 'string' && res.status < 500 ? error : `서버 오류 (HTTP ${res.status})`, res.status);
    }
    return (await (text ? res.text() : res.json())) as T;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError('서버에 연결하지 못했어요');
  } finally {
    clearTimeout(timer);
  }
}
