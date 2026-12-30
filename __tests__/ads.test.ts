import { MAX_LIST_ADS, NO_ADS, parseAds, withAds } from '../src/lib/ads';

const UNIT = 'ca-app-pub-1234567890123456/1234567890';
const nums = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
/** 광고 바로 앞에 있는 가게 번호 */
const before = (n: number) => {
  const rows = withAds(nums(n), true);
  return rows.flatMap((r, i) => (r.kind === 'ad' ? [(rows[i - 1] as { place: number }).place] : []));
};

describe('withAds', () => {
  it('5번째 가게 뒤, 그다음부터 10곳마다', () => expect(before(40)).toEqual([5, 15, 25, 35]));
  it('목록 맨 끝에는 넣지 않는다', () => {
    expect(before(5)).toEqual([]);
    expect(before(6)).toEqual([5]);
    expect(before(15)).toEqual([5]);
    expect(before(0)).toEqual([]);
  });
  it('꺼져 있으면 가게만', () => expect(withAds(nums(40), false).every((r) => r.kind === 'place')).toBe(true));
  it('개수 제한이 있고 가게는 빠지거나 순서가 바뀌지 않는다', () => {
    const rows = withAds(nums(500), true);
    expect(rows.filter((r) => r.kind === 'ad')).toHaveLength(MAX_LIST_ADS);
    expect(rows.flatMap((r) => (r.kind === 'place' ? [r.place] : []))).toEqual(nums(500));
  });
});

describe('parseAds', () => {
  const on = { enabled: true, androidUnit: UNIT };
  it('값이 없거나 이상하면 광고 없음', () => {
    for (const v of [undefined, null, 'x', [], {}]) expect(parseAds(v)).toMatchObject({ list: { enabled: false }, detail: { enabled: false } });
    expect(NO_ADS.list.enabled).toBe(false);
  });
  it('테스트 광고는 ID 없이 켜진다', () => {
    expect(parseAds({ test: true, list: { enabled: true, androidUnit: '' }, detail: { enabled: false, androidUnit: '' } }))
      .toEqual({ test: true, list: { enabled: true, androidUnit: '' }, detail: { enabled: false, androidUnit: '' } });
  });
  it('test 값이 분명히 false 일 때만 실제 광고', () => {
    expect(parseAds({ list: on, detail: on }).test).toBe(true);
    expect(parseAds({ test: false, list: on, detail: on })).toEqual({ test: false, list: on, detail: on });
  });
  it('실제 광고인데 ID 가 없거나 틀린 위치는 끈다', () => {
    const s = parseAds({ test: false, list: { enabled: true, androidUnit: '' }, detail: { enabled: true, androidUnit: UNIT.replace('/', '~') } });
    expect([s.list.enabled, s.detail.enabled]).toEqual([false, false]);
  });
});
