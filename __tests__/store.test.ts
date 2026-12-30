import AsyncStorage from '@react-native-async-storage/async-storage';

import { fetchPlaces, fetchPrograms, type Place } from '../src/api/places';
import { CHUNK, readPlacesCache, writePlacesCache } from '../src/lib/placesCache';
import { usePlacesStore } from '../src/store/places';
import { withProgramColors } from '../src/lib/programColors';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../src/api/places', () => ({ fetchPlaces: jest.fn(), fetchPrograms: jest.fn(() => Promise.resolve([])) }));

const sample: Place[] = [{
  id: 1, name: 'A', address: null, lat: 37.5, lng: 127, phone: null, kakaoPlaceId: 'k1',
  programs: [{ id: 'ttoganjip', shortName: '또간집', color: '#FF6B3D' }], appearances: [],
}];
const mockFetch = fetchPlaces as jest.Mock;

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
  await writePlacesCache(sample);
  mockFetch.mockRejectedValue(new Error('offline'));
  await usePlacesStore.getState().load();
  expect(usePlacesStore.getState()).toMatchObject({ status: 'ready', places: withProgramColors(sample) });
});

it('서버 성공 → 교체하고 캐시에 저장', async () => {
  mockFetch.mockResolvedValue(sample);
  await usePlacesStore.getState().load();
  expect(usePlacesStore.getState()).toMatchObject({ status: 'ready', places: withProgramColors(sample) });
  expect(await readPlacesCache()).toEqual(withProgramColors(sample));
});

it('배지 색은 앱 색으로 바꿔서 보여 준다(서버 색은 비슷한 색끼리 몰려 있어서)', async () => {
  mockFetch.mockResolvedValue(sample);
  await usePlacesStore.getState().load();
  expect(usePlacesStore.getState().places[0].programs[0].color).toBe('#EA580C');
});

const withProgram: Place[] = [{ ...sample[0], appearances: [{
  programId: 'ttoganjip', programName: '또간집', episodeNo: 1, episodeTitle: '1회',
  region: '서울', videoId: null, rank: null, menu: null,
}] }];

it('서버 대기 중에도 캐시의 가게와 프로그램을 함께 보여 준다', async () => {
  await writePlacesCache(withProgram);
  let rejectRequest!: (reason: Error) => void;
  mockFetch.mockImplementation(() => new Promise((_resolve, reject) => { rejectRequest = reject; }));
  const loading = usePlacesStore.getState().load();
  await new Promise((r) => setTimeout(r, 0));
  expect(usePlacesStore.getState()).toMatchObject({ status: 'loading', places: withProgramColors(withProgram), programs: [{ id: 'ttoganjip', name: '또간집' }] });
  rejectRequest(new Error('offline'));
  await loading;
});

it('프로그램 API 응답을 기다리는 동안 가게 출연 정보로 프로그램을 표시한다', async () => {
  mockFetch.mockResolvedValue(withProgram);
  (fetchPrograms as jest.Mock).mockReturnValueOnce(new Promise(() => {}));
  await usePlacesStore.getState().load();
  expect(usePlacesStore.getState()).toMatchObject({ status: 'ready', programs: [{ id: 'ttoganjip', name: '또간집' }] });
});

it('가게가 많아도 나눠 저장해 순서대로 다시 읽고, 예전 한 줄 저장은 지운다', async () => {
  await AsyncStorage.setItem('matcast:places:v1', '[]');
  const many = Array.from({ length: CHUNK * 2 + 1 }, (_, i) => ({ ...sample[0], id: i + 1 }));
  await writePlacesCache(many);
  expect(await readPlacesCache()).toEqual(many);
  expect(await AsyncStorage.getItem('matcast:places:v1')).toBeNull();
  // 안드로이드가 한 줄로 읽을 수 있는 크기(2MB)보다 훨씬 작아야 한다
  const rows = await AsyncStorage.multiGet(await AsyncStorage.getAllKeys());
  expect(Math.max(...rows.map(([, v]) => v?.length ?? 0))).toBeLessThan(700_000);
  // 가게가 줄면 남은 예전 조각을 섞지 않는다
  await writePlacesCache(sample);
  expect(await readPlacesCache()).toEqual(sample);
});

it('조각이 하나라도 없으면 반쪽 목록 대신 없는 것으로 본다', async () => {
  await writePlacesCache(Array.from({ length: CHUNK + 1 }, (_, i) => ({ ...sample[0], id: i + 1 })));
  await AsyncStorage.removeItem('matcast:places:v2:1');
  expect(await readPlacesCache()).toBeNull();
});
