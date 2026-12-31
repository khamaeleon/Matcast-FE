import AsyncStorage from '@react-native-async-storage/async-storage';

import { fetchPlacesText, fetchPrograms, type Place } from '../src/api/places';
import { CHUNK, readPlacesCache, writePlacesCache } from '../src/lib/placesCache';
import { usePlacesStore } from '../src/store/places';
import { withProgramColors } from '../src/lib/programColors';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/api/places', () => ({ fetchPlacesText: jest.fn(), fetchPrograms: jest.fn(() => Promise.resolve([])) }));

const sample: Place[] = [{
  id: 1, name: 'A', address: null, lat: 37.5, lng: 127, phone: null, kakaoPlaceId: 'k1',
  programs: [{ id: 'ttoganjip', shortName: '또간집', color: '#FF6B3D' }], appearances: [],
}];
const mockFetch = fetchPlacesText as jest.Mock;

beforeEach(async () => {
  await AsyncStorage.clear();
  usePlacesStore.setState({ places: [], programs: [], status: 'idle' });
  mockFetch.mockReset();
});

it('서버 실패 + 캐시 없음 → error', async () => {
  mockFetch.mockRejectedValue(new Error('offline'));
  await usePlacesStore.getState().load();
  expect(usePlacesStore.getState().status).toBe('error');
});

it('서버 실패 + 캐시 있음 → 캐시로 ready', async () => {
  await writePlacesCache(JSON.stringify(sample));
  mockFetch.mockRejectedValue(new Error('offline'));
  await usePlacesStore.getState().load();
  expect(usePlacesStore.getState()).toMatchObject({ status: 'ready', places: withProgramColors(sample) });
});

it('서버 성공 → 교체하고 캐시에 저장', async () => {
  mockFetch.mockResolvedValue(JSON.stringify(sample));
  await usePlacesStore.getState().load();
  expect(usePlacesStore.getState()).toMatchObject({ status: 'ready', places: withProgramColors(sample) });
  expect(await readPlacesCache()).toBe(JSON.stringify(sample));
});

it('배지 색은 앱 색으로 바꿔서 보여 준다(서버 색은 비슷한 색끼리 몰려 있어서)', async () => {
  mockFetch.mockResolvedValue(JSON.stringify(sample));
  await usePlacesStore.getState().load();
  expect(usePlacesStore.getState().places[0].programs[0].color).toBe('#EA580C');
});

const withProgram: Place[] = [{ ...sample[0], appearances: [{
  programId: 'ttoganjip', programName: '또간집', episodeNo: 1, episodeTitle: '1회',
  region: '서울', videoId: null, rank: null, menu: null,
}] }];

it('서버 대기 중에도 캐시의 가게와 프로그램을 함께 보여 준다', async () => {
  await writePlacesCache(JSON.stringify(withProgram));
  let rejectRequest!: (reason: Error) => void;
  mockFetch.mockImplementation(() => new Promise((_resolve, reject) => { rejectRequest = reject; }));
  const loading = usePlacesStore.getState().load();
  await new Promise((r) => setTimeout(r, 0));
  expect(usePlacesStore.getState()).toMatchObject({ status: 'loading', places: withProgramColors(withProgram), programs: [{ id: 'ttoganjip', name: '또간집' }] });
  rejectRequest(new Error('offline'));
  await loading;
});

it('프로그램 API 응답을 기다리는 동안 가게 출연 정보로 프로그램을 표시한다', async () => {
  mockFetch.mockResolvedValue(JSON.stringify(withProgram));
  (fetchPrograms as jest.Mock).mockReturnValueOnce(new Promise(() => {}));
  await usePlacesStore.getState().load();
  expect(usePlacesStore.getState()).toMatchObject({ status: 'ready', programs: [{ id: 'ttoganjip', name: '또간집' }] });
});

it('서버 것이 저장해 둔 것과 같으면 가게 목록을 다시 만들지 않고(핀을 두 번 그리지 않게), 다르면 바꾼다', async () => {
  await writePlacesCache(JSON.stringify(sample));
  let answer!: (text: string) => void;
  mockFetch.mockImplementation(() => new Promise((resolve) => { answer = resolve; }));
  const loading = usePlacesStore.getState().load();
  await new Promise((r) => setTimeout(r, 0));
  const first = usePlacesStore.getState().places;
  expect(first).toHaveLength(1);
  answer(JSON.stringify(sample));
  await loading;
  expect(usePlacesStore.getState().status).toBe('ready');
  expect(usePlacesStore.getState().places).toBe(first);

  const changed = JSON.stringify([{ ...sample[0], name: 'B' }]);
  mockFetch.mockResolvedValue(changed);
  await usePlacesStore.getState().load();
  expect(usePlacesStore.getState().places[0].name).toBe('B');
  expect(await readPlacesCache()).toBe(changed);
});

it('깨진 응답이면 저장하지 않고 캐시를 그대로 보여 준다', async () => {
  await writePlacesCache(JSON.stringify(sample));
  mockFetch.mockResolvedValue('<html>');
  await usePlacesStore.getState().load();
  expect(usePlacesStore.getState()).toMatchObject({ status: 'ready', places: [{ name: 'A' }] });
  expect(await readPlacesCache()).toBe(JSON.stringify(sample));
});

it('길어도 나눠 저장해 그대로 다시 읽고(이모지를 가르지 않는다), 예전 저장은 지운다', async () => {
  await AsyncStorage.multiSet([['matcast:places:v1', '[]'], ['matcast:places:v2', '1'], ['matcast:places:v2:0', '[]']]);
  const text = `${'가'.repeat(CHUNK - 1)}😋${'나'.repeat(CHUNK)}`;
  await writePlacesCache(text);
  expect(await readPlacesCache()).toBe(text);
  const keys = await AsyncStorage.getAllKeys();
  expect(keys.every((k) => k.startsWith('matcast:places:v3'))).toBe(true);
  // 안드로이드가 한 줄로 읽을 수 있는 크기(2MB)보다 작고, 조각마다 온전한 글자여야 한다
  for (const [, v] of await AsyncStorage.multiGet(keys)) {
    expect(Buffer.byteLength(v!)).toBeLessThan(1_600_000);
    expect(Buffer.from(v!).toString()).toBe(v);
  }
  // 줄면 남은 예전 조각을 섞지 않는다
  await writePlacesCache('[]');
  expect(await readPlacesCache()).toBe('[]');
});

it('조각이 하나라도 없으면 반쪽 목록 대신 없는 것으로 본다', async () => {
  await writePlacesCache('가'.repeat(CHUNK + 1));
  await AsyncStorage.removeItem('matcast:places:v3:1');
  expect(await readPlacesCache()).toBeNull();
});
