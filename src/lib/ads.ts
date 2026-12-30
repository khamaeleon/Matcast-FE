/** 광고 설정(서버 GET /config 의 ads, 어드민 '광고 관리')과 목록에 광고를 끼우는 위치 */
export type AdArea = 'list' | 'detail';
export type AdSettings = { test: boolean } & Record<AdArea, { enabled: boolean; androidUnit: string }>;

const off = { enabled: false, androidUnit: '' };
/** 설정을 받기 전이거나 못 받으면 광고 없음 */
export const NO_ADS: AdSettings = { test: true, list: off, detail: off };

const UNIT_RE = /^ca-app-pub-\d{16}\/\d{10}$/;
type Raw = Record<string, unknown>;
const isObj = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);

/** 서버 값 → 설정. test 가 분명히 false 일 때만 실제 광고, 그때 단위 ID 가 없거나 틀린 위치는 끈다 */
export function parseAds(raw: unknown): AdSettings {
  if (!isObj(raw)) return NO_ADS;
  const test = raw.test !== false;
  const area = (v: unknown) => {
    if (!isObj(v) || v.enabled !== true) return off;
    const androidUnit = typeof v.androidUnit === 'string' && UNIT_RE.test(v.androidUnit) ? v.androidUnit : '';
    return test || androidUnit ? { enabled: true, androidUnit } : off;
  };
  return { test, list: area(raw.list), detail: area(raw.detail) };
}

/** 목록: 5번째 가게 뒤에 첫 광고, 그다음부터 가게 10곳마다. 받아 둔 광고가 끝없이 쌓이지 않게 10개까지 */
export const FIRST_AD = 5;
export const AD_EVERY = 10;
export const MAX_LIST_ADS = 10;

export type ListRow<T> = { kind: 'place'; place: T } | { kind: 'ad'; slot: number };

/** 가게 사이에 광고 칸을 끼운다. 뒤에 가게가 더 있을 때만(목록 맨 끝에는 넣지 않는다) */
export function withAds<T>(places: T[], show: boolean): ListRow<T>[] {
  const rows: ListRow<T>[] = [];
  places.forEach((place, i) => {
    const slot = (i - FIRST_AD) / AD_EVERY;
    if (show && slot >= 0 && slot < MAX_LIST_ADS && Number.isInteger(slot)) rows.push({ kind: 'ad', slot });
    rows.push({ kind: 'place', place });
  });
  return rows;
}
