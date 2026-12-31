import { usableLogins, type LoginConfig } from '../lib/logins';
import { request } from './client';

/* 응답 타입 — Matcast-BE src/routes/reviews.js, auth.js */
/** 주소는 서버 기준 경로이고 로그인 토큰을 보내야 받을 수 있다 → components/ReviewPhotos */
export type ReviewPhoto = { key: string; url: string; thumbUrl: string };
/** photos 는 사진 기능이 없는 예전 서버에서는 오지 않는다 */
export type Review = { id: number; nickname: string; body: string; photos?: ReviewPhoto[]; createdAt: string; edited: boolean; mine: boolean };
/** 로그인 전(locked): 개수와, 글자 모양만 비슷한 뜻 없는 글 최대 2개. 실제 후기는 서버가 보내지 않는다 */
export type ReviewPage =
  | { locked: true; loginReady: boolean; count: number; previews: string[] }
  /** reward: 이 가게에서 아직 받을 수 있는 포인트 — all 후기와 사진, photo 사진만 더하면, done 다 했음 */
  | { locked: false; count: number; reward?: 'all' | 'photo' | 'done'; reviews: Review[]; next: number | null };
export type Me = { id: number; nickname: string; points: number; reviewCount: number; rewardCount: number; blockCount: number; attendanceCount: number; attendedToday: boolean };
export type ReportReason = 'spam' | 'abuse' | 'privacy' | 'other';

export const fetchReviews = (placeId: number, token: string | null, before?: number) =>
  request<ReviewPage>('GET', `/places/${placeId}/reviews${before ? `?before=${before}` : ''}`, { token });
export const createReview = (placeId: number, body: string, photos: string[], token: string) => request<Review>('POST', `/places/${placeId}/reviews`, { token, body: { body, photos } });
export const updateReview = (id: number, body: string, photos: string[], token: string) => request<Review>('PATCH', `/reviews/${id}`, { token, body: { body, photos } });
export const deleteReview = (id: number, token: string) => request('DELETE', `/reviews/${id}`, { token });
export const reportReview = (id: number, reason: ReportReason, token: string) => request('POST', `/reviews/${id}/report`, { token, body: { reason } });
export const blockAuthor = (id: number, token: string) => request('POST', `/reviews/${id}/block`, { token });

/** 서버에 켜져 있는 로그인 */
export const fetchLogins = async () => usableLogins(await request<LoginConfig>('GET', '/config'));
export const exchangeCode = (code: string, verifier: string) => request<{ token: string; user: Me }>('POST', '/auth/token', { body: { code, verifier } });
export const fetchMe = (token: string) => request<Me>('GET', '/me', { token });
export const updateNickname = (nickname: string, token: string) => request<Me>('PATCH', '/me', { token, body: { nickname } });
export const clearBlocks = (token: string) => request<Me>('DELETE', '/me/blocks', { token });
export const checkIn = (token: string) => request<Me>('POST', '/me/attendance', { token });
export const deleteMe = (token: string) => request('DELETE', '/me', { token });
export const logoutServer = (token: string) => request('POST', '/auth/logout', { token });
