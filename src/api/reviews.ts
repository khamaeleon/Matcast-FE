import { request } from './client';

/* 응답 타입 — Matcast-BE src/routes/reviews.js, auth.js */
export type Review = { id: number; nickname: string; body: string; createdAt: string; edited: boolean; mine: boolean };
/** 로그인 전(locked): 개수와, 글자 모양만 비슷한 뜻 없는 글 최대 2개. 실제 후기는 서버가 보내지 않는다 */
export type ReviewPage =
  | { locked: true; loginReady: boolean; count: number; previews: string[] }
  | { locked: false; count: number; reviews: Review[]; next: number | null };
export type Me = { id: number; nickname: string; points: number; reviewCount: number; rewardCount: number; blockCount: number; attendanceCount: number; attendedToday: boolean };
export type ReportReason = 'spam' | 'abuse' | 'privacy' | 'other';

export const fetchReviews = (placeId: number, token: string | null, before?: number) =>
  request<ReviewPage>('GET', `/places/${placeId}/reviews${before ? `?before=${before}` : ''}`, { token });
export const createReview = (placeId: number, body: string, token: string) => request<Review>('POST', `/places/${placeId}/reviews`, { token, body: { body } });
export const updateReview = (id: number, body: string, token: string) => request<Review>('PATCH', `/reviews/${id}`, { token, body: { body } });
export const deleteReview = (id: number, token: string) => request('DELETE', `/reviews/${id}`, { token });
export const reportReview = (id: number, reason: ReportReason, token: string) => request('POST', `/reviews/${id}/report`, { token, body: { reason } });
export const blockAuthor = (id: number, token: string) => request('POST', `/reviews/${id}/block`, { token });

/** 서버에 카카오 로그인이 켜져 있는지 */
export const fetchLoginReady = async () => (await request<{ login?: boolean }>('GET', '/config')).login === true;
export const exchangeCode = (code: string, verifier: string) => request<{ token: string; user: Me }>('POST', '/auth/token', { body: { code, verifier } });
export const fetchMe = (token: string) => request<Me>('GET', '/me', { token });
export const updateNickname = (nickname: string, token: string) => request<Me>('PATCH', '/me', { token, body: { nickname } });
export const clearBlocks = (token: string) => request<Me>('DELETE', '/me/blocks', { token });
export const checkIn = (token: string) => request<Me>('POST', '/me/attendance', { token });
export const deleteMe = (token: string) => request('DELETE', '/me', { token });
export const logoutServer = (token: string) => request('POST', '/auth/logout', { token });
