import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { create } from 'zustand';

import { API_URL, ApiError } from '../api/client';
import { checkIn, deleteMe, exchangeCode, fetchLogins, fetchMe, logoutServer, type Me } from '../api/reviews';
import type { LoginProvider } from '../lib/logins';
import { parseAuthUrl } from '../lib/reviews';

/** 웹 버전(어드민 미리보기)은 로그인하지 않는다 */
export const canLogin = Platform.OS !== 'web';
export const TOKEN_KEY = 'matcast.token';
export const VERIFIER_KEY = 'matcast.verifier';
const RETURN_URL = 'matcast://auth';

type State = {
  token: string | null;
  user: Me | null;
  /** 지금 진행 중인 로그인 */
  busy: LoginProvider | null;
  /** 서버에 켜져 있어 고를 수 있는 로그인(모르면 빈 목록) */
  logins: LoginProvider[];
  checkLogins: () => Promise<void>;
  hydrate: () => Promise<void>;
  /** 카카오·구글 로그인. 로그인했으면 true, 사용자가 그만뒀으면 false, 문제가 있으면 오류를 던진다 */
  login: (provider: LoginProvider) => Promise<boolean>;
  /** 돌아온 주소로 로그인을 마친다. 앱이 도중에 꺼졌다 켜지면 app/auth.tsx 가 부른다 — 같은 code 는 한 번만 보낸다 */
  finish: (url: string) => Promise<boolean>;
  refresh: () => Promise<void>;
  setUser: (user: Me) => void;
  /** 출석체크(하루 한 번, 서버가 센다) */
  attend: () => Promise<void>;
  /** 토큰이 끝났을 때(서버 401) 이 기기에서만 지운다 */
  clear: () => Promise<void>;
  logout: () => Promise<void>;
  withdraw: () => Promise<void>;
};

let last: { code: string; done: Promise<boolean> } | null = null;

/** 로그인(카카오·구글). 토큰은 기기의 안전한 저장소에만 둔다 */
export const useSessionStore = create<State>((set, get) => ({
  token: null,
  user: null,
  busy: null,
  logins: [],
  checkLogins: async () => {
    if (!canLogin || get().logins.length) return;
    const logins = await fetchLogins().catch(() => []);
    if (logins.length) set({ logins });
  },
  hydrate: async () => {
    if (!canLogin) return;
    get().checkLogins();
    const token = await SecureStore.getItemAsync(TOKEN_KEY).catch(() => null);
    if (!token || get().token) return;
    set({ token });
    await get().refresh();
  },
  login: async (provider) => {
    if (!canLogin || get().busy) return false;
    set({ busy: provider });
    try {
      const verifier = [...Crypto.getRandomBytes(32)].map((b) => b.toString(16).padStart(2, '0')).join('');
      const hash = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, verifier, { encoding: Crypto.CryptoEncoding.BASE64 });
      const challenge = hash.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      await SecureStore.setItemAsync(VERIFIER_KEY, verifier);
      const res = await WebBrowser.openAuthSessionAsync(`${API_URL}/auth/${provider}/start?challenge=${challenge}`, RETURN_URL);
      return res.type === 'success' ? await get().finish(res.url) : !!get().token;
    } finally {
      set({ busy: null });
    }
  },
  finish: (url) => {
    const r = parseAuthUrl(url);
    if ('error' in r) return r.error === 'cancel' ? Promise.resolve(false) : Promise.reject(new ApiError('로그인하지 못했어요. 다시 시도해 주세요'));
    if (last?.code === r.code) return last.done;
    const done = (async () => {
      const verifier = await SecureStore.getItemAsync(VERIFIER_KEY);
      if (!verifier) throw new ApiError('로그인 시간이 지났어요. 다시 시도해 주세요');
      const { token, user } = await exchangeCode(r.code, verifier);
      await SecureStore.setItemAsync(TOKEN_KEY, token);
      await SecureStore.deleteItemAsync(VERIFIER_KEY).catch(() => {});
      set({ token, user });
      return true;
    })();
    last = { code: r.code, done };
    return done;
  },
  refresh: async () => {
    const { token } = get();
    if (!token) return;
    try {
      const user = await fetchMe(token);
      if (get().token === token) set({ user });
    } catch (e) {
      if (e instanceof ApiError && e.status === 401 && get().token === token) await get().clear();
    }
  },
  setUser: (user) => set({ user }),
  attend: async () => {
    const { token } = get();
    if (!token) return;
    try {
      const user = await checkIn(token);
      if (get().token === token) set({ user });
    } catch (e) {
      if (e instanceof ApiError && e.status === 401 && get().token === token) await get().clear();
      throw e;
    }
  },
  clear: async () => {
    set({ token: null, user: null });
    await SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => {});
  },
  logout: async () => {
    const { token } = get();
    await get().clear();
    if (token) await logoutServer(token).catch(() => {}); // 못 보내도 이 기기에서는 로그아웃된다
  },
  withdraw: async () => {
    const { token } = get();
    if (!token) return;
    await deleteMe(token); // 실패하면 로그인한 채로 둔다
    await get().clear();
  },
}));
