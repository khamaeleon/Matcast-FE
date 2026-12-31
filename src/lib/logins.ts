export type LoginProvider = 'kakao' | 'google';
/** GET /config 의 로그인 부분 */
export type LoginConfig = { login?: boolean; logins?: string[] };

/** 고를 수 있는 로그인을 버튼 순서대로(앱이 아는 것만). logins 가 없는 예전 서버는 login 이 카카오를 뜻한다 */
export const usableLogins = ({ login, logins }: LoginConfig): LoginProvider[] =>
  (['kakao', 'google'] as const).filter((p) => (logins ? logins.includes(p) : p === 'kakao' && login === true));
