import { ApiError } from '../src/api/client';
import { checkIn, deleteMe, exchangeCode, fetchLogins, fetchMe, type Me } from '../src/api/reviews';
import { usableLogins } from '../src/lib/logins';
import { ago, parseAuthUrl, reviewLength } from '../src/lib/reviews';
import { TOKEN_KEY, useSessionStore, VERIFIER_KEY } from '../src/store/session';

const mockSafe = new Map<string, string>();
const mockOpen = jest.fn();
jest.mock('expo-secure-store', () => ({
  getItemAsync: async (k: string) => mockSafe.get(k) ?? null,
  setItemAsync: async (k: string, v: string) => { mockSafe.set(k, v); },
  deleteItemAsync: async (k: string) => { mockSafe.delete(k); },
}));
jest.mock('expo-crypto', () => ({
  getRandomBytes: (n: number) => new Uint8Array(n).fill(7),
  digestStringAsync: async () => 'a+b/c=',
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  CryptoEncoding: { BASE64: 'base64' },
}));
jest.mock('expo-web-browser', () => ({ openAuthSessionAsync: (...a: unknown[]) => mockOpen(...a) }));
jest.mock('../src/api/reviews', () => ({ checkIn: jest.fn(), exchangeCode: jest.fn(), fetchLogins: jest.fn(async () => []), fetchMe: jest.fn(), deleteMe: jest.fn(), logoutServer: jest.fn(async () => {}) }));

const me: Me = { id: 1, nickname: '맛손님12345', points: 0, reviewCount: 0, rewardCount: 0, blockCount: 0, attendanceCount: 0, attendedToday: false };
const exchange = exchangeCode as jest.Mock;
const s = () => useSessionStore.getState();
let n = 0;
const back = () => ({ type: 'success', url: `matcast://auth?code=code-${++n}` });

beforeEach(() => {
  mockSafe.clear();
  jest.clearAllMocks();
  useSessionStore.setState({ token: null, user: null, busy: null });
  exchange.mockResolvedValue({ token: 'tok', user: me });
});

describe('로그인', () => {
  it('해시만 주소에 넣고, 돌아온 code 와 원래 값으로 토큰을 받아 안전한 저장소에 둔다', async () => {
    mockOpen.mockImplementation(async () => back());
    expect(await s().login('kakao')).toBe(true);
    const verifier = '07'.repeat(32);
    expect(mockOpen.mock.calls[0][0]).toMatch(/\/auth\/kakao\/start\?challenge=a-b_c$/);
    expect(mockOpen.mock.calls[0][0]).not.toContain(verifier);
    expect(exchange).toHaveBeenCalledWith(`code-${n}`, verifier);
    expect([mockSafe.get(TOKEN_KEY), mockSafe.has(VERIFIER_KEY), s().token, s().user, s().busy]).toEqual(['tok', false, 'tok', me, null]);
  });

  it('같은 주소가 두 번 와도 한 번만 보낸다', async () => {
    mockSafe.set(VERIFIER_KEY, 'v');
    const { url } = back();
    expect(await Promise.all([s().finish(url), s().finish(url)])).toEqual([true, true]);
    expect(exchange).toHaveBeenCalledTimes(1);
  });

  it('그만두면 false, 실패하면 오류 — 둘 다 로그인되지 않고 다시 누를 수 있다', async () => {
    mockOpen.mockResolvedValueOnce({ type: 'dismiss' });
    expect(await s().login('kakao')).toBe(false);
    mockOpen.mockResolvedValueOnce({ type: 'success', url: 'matcast://auth?error=cancel' });
    expect(await s().login('kakao')).toBe(false);
    mockOpen.mockResolvedValueOnce({ type: 'success', url: 'matcast://auth?error=failed' });
    await expect(s().login('kakao')).rejects.toThrow('로그인하지 못했어요');
    expect([s().token, s().busy]).toEqual([null, null]);
  });

  it('앱을 켤 때 토큰이 끝났으면(401) 지우고, 연결만 안 되면 그대로 둔다', async () => {
    mockSafe.set(TOKEN_KEY, 'old');
    (fetchMe as jest.Mock).mockRejectedValueOnce(new ApiError('서버에 연결하지 못했어요'));
    await s().hydrate();
    expect(s().token).toBe('old');
    (fetchMe as jest.Mock).mockRejectedValueOnce(new ApiError('로그인해 주세요', 401));
    await s().refresh();
    expect([s().token, mockSafe.has(TOKEN_KEY)]).toEqual([null, false]);
  });

  it('구글을 고르면 구글 로그인으로 보낸다', async () => {
    mockOpen.mockImplementation(async () => { expect(s().busy).toBe('google'); return back(); });
    expect(await s().login('google')).toBe(true);
    expect(mockOpen.mock.calls[0][0]).toMatch(/\/auth\/google\/start\?challenge=a-b_c$/);
  });

  it('고를 수 있는 로그인: 확인에 실패하면 없는 것으로 보고 다음에 다시 묻는다', async () => {
    useSessionStore.setState({ logins: [] });
    (fetchLogins as jest.Mock).mockRejectedValueOnce(new ApiError('서버에 연결하지 못했어요'));
    await s().checkLogins();
    expect(s().logins).toEqual([]);
    (fetchLogins as jest.Mock).mockResolvedValueOnce(['kakao', 'google']);
    await s().checkLogins();
    expect(s().logins).toEqual(['kakao', 'google']);
  });

  it('서버 설정 읽기: 켜진 것만, 예전 서버는 카카오만, 모르는 것은 뺀다', () => {
    expect(usableLogins({ login: true, logins: ['google', 'kakao', 'naver'] })).toEqual(['kakao', 'google']);
    expect(usableLogins({ login: false, logins: ['google'] })).toEqual(['google']);
    expect(usableLogins({ login: true })).toEqual(['kakao']);
    expect(usableLogins({})).toEqual([]);
  });

  it('출석체크: 받은 정보로 바꾸고, 연결이 안 되면 그대로, 토큰이 끝났으면(401) 로그아웃', async () => {
    useSessionStore.setState({ token: 'tok', user: me });
    const after = { ...me, attendanceCount: 1, attendedToday: true };
    (checkIn as jest.Mock).mockResolvedValueOnce(after);
    await s().attend();
    expect(s().user).toEqual(after);
    (checkIn as jest.Mock).mockRejectedValueOnce(new ApiError('서버에 연결하지 못했어요'));
    await expect(s().attend()).rejects.toThrow();
    expect([s().token, s().user]).toEqual(['tok', after]);
    (checkIn as jest.Mock).mockRejectedValueOnce(new ApiError('로그인해 주세요', 401));
    await expect(s().attend()).rejects.toThrow();
    expect(s().token).toBeNull();
  });

  it('탈퇴에 실패하면 로그인한 채로 둔다', async () => {
    useSessionStore.setState({ token: 'tok', user: me });
    (deleteMe as jest.Mock).mockRejectedValueOnce(new ApiError('서버에 연결하지 못했어요'));
    await expect(s().withdraw()).rejects.toThrow();
    expect(s().token).toBe('tok');
    (deleteMe as jest.Mock).mockResolvedValueOnce({ ok: true });
    await s().withdraw();
    expect(s().token).toBeNull();
  });
});

describe('후기 도우미', () => {
  it('돌아온 주소 읽기', () => {
    expect(parseAuthUrl('matcast://auth?code=ab-C_1')).toEqual({ code: 'ab-C_1' });
    expect(parseAuthUrl('matcast://auth?error=expired')).toEqual({ error: 'expired' });
    expect(parseAuthUrl('https://evil.test/auth?code=x')).toEqual({ error: 'failed' });
  });
  it('지난 시간', () => {
    const now = new Date(2026, 11, 30, 12).getTime();
    const at = (min: number) => ago(new Date(now - min * 60_000).toISOString(), now);
    expect([at(-5), at(0), at(5), at(60), at(60 * 24 * 3), at(60 * 24 * 8)]).toEqual(['방금', '방금', '5분 전', '1시간 전', '3일 전', '2026. 12. 22.']);
  });
  it('서버와 같은 방식으로 글자를 센다', () => expect(reviewLength('  맛있어요\n\n\n\n꼭😋 ')).toBe(8));
});
