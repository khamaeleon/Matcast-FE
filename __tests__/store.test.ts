import AsyncStorage from '@react-native-async-storage/async-storage';

import { fetchPlaces, fetchPrograms, type Place } from '../src/api/places';
import { CACHE_KEY, usePlacesStore } from '../src/store/places';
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
  await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(sample));
  mockFetch.mockRejectedValue(new Error('offline'));
  await usePlacesStore.getState().load();
  expect(usePlacesStore.getState()).toMatchObject({ status: 'ready', places: withProgramColors(sample) });
});

it('서버 성공 → 교체하고 캐시에 저장', async () => {
  mockFetch.mockResolvedValue(sample);
  await usePlacesStore.getState().load();
  expect(usePlacesStore.getState()).toMatchObject({ status: 'ready', places: withProgramColors(sample) });
  expect(JSON.parse((await AsyncStorage.getItem(CACHE_KEY))!)).toEqual(withProgramColors(sample));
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
  await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(withProgram));
  let rejectRequest!: (reason: Error) => void;
  mockFetch.mockImplementation(() => new Promise((_resolve, reject) => { rejectRequest = reject; }));
  const loading = usePlacesStore.getState().load();
  await Promise.resolve();
  await Promise.resolve();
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
