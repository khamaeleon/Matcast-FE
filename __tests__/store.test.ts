import AsyncStorage from '@react-native-async-storage/async-storage';

import { fetchPlaces, type Place } from '../src/api/places';
import { CACHE_KEY, usePlacesStore } from '../src/store/places';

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
  expect(usePlacesStore.getState()).toMatchObject({ status: 'ready', places: sample });
});

it('서버 성공 → 교체하고 캐시에 저장', async () => {
  mockFetch.mockResolvedValue(sample);
  await usePlacesStore.getState().load();
  expect(usePlacesStore.getState()).toMatchObject({ status: 'ready', places: sample });
  expect(JSON.parse((await AsyncStorage.getItem(CACHE_KEY))!)).toEqual(sample);
});
