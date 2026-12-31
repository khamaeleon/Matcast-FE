/** 서버(Matcast-BE src/reviews/store.js)와 같은 길이 */
export const REVIEW_MIN = 10;
export const REVIEW_MAX = 500;
/** 서버가 저장할 때 정리하는 것과 같은 방식으로 센다 */
export const reviewLength = (body: string) => [...body.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim()].length;

/** '방금' '5분 전' '3일 전', 한 주가 지나면 날짜 */
export function ago(iso: string, now = Date.now()): string {
  const d = new Date(iso);
  const min = Math.floor((now - d.getTime()) / 60_000);
  if (min < 1) return '방금';
  if (min < 60) return `${min}분 전`;
  if (min < 60 * 24) return `${Math.floor(min / 60)}시간 전`;
  if (min < 60 * 24 * 7) return `${Math.floor(min / 1440)}일 전`;
  return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
}

/** 로그인하고 돌아온 주소(matcast://auth?code=…)에서 결과를 읽는다 */
export function parseAuthUrl(url: string): { code: string } | { error: string } {
  const q = /^matcast:\/\/auth\/?\?([^#]*)/.exec(url)?.[1] ?? '';
  const get = (k: string) => new RegExp(`(?:^|&)${k}=([\\w-]+)`).exec(q)?.[1];
  const code = get('code');
  return code ? { code } : { error: get('error') ?? 'failed' };
}
