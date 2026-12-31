import * as Location from 'expo-location';

import { useLocationStore } from '../src/store/location';

jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  requestForegroundPermissionsAsync: jest.fn(async () => ({ granted: true, canAskAgain: true })),
  getLastKnownPositionAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));
const last = Location.getLastKnownPositionAsync as jest.Mock;
const now = Location.getCurrentPositionAsync as jest.Mock;
const at = (latitude: number) => ({ coords: { latitude, longitude: 127 } });
const s = () => useLocationStore.getState();

beforeEach(() => {
  jest.clearAllMocks();
  useLocationStore.setState({ me: null, permission: 'unknown' });
});

it('새 위치를 재는 동안 방금 잰 위치를 먼저 보여 준다', async () => {
  last.mockResolvedValue(at(37));
  let done!: (p: unknown) => void;
  now.mockImplementation(() => new Promise((r) => { done = r; }));
  const p = s().locate();
  await new Promise((r) => setTimeout(r, 0));
  expect(s().me).toEqual({ lat: 37, lng: 127 });
  done(at(38));
  expect(await p).toEqual({ lat: 38, lng: 127 });
  expect(s().me).toEqual({ lat: 38, lng: 127 });
});

it('방금 잰 위치가 없으면 기다리고, 새로 재지 못하면 있던 위치를 쓴다', async () => {
  last.mockResolvedValue(null);
  now.mockResolvedValueOnce(at(38));
  expect(await s().locate()).toEqual({ lat: 38, lng: 127 });
  now.mockRejectedValueOnce(new Error('꺼짐'));
  expect(await s().locate()).toEqual({ lat: 38, lng: 127 });
  useLocationStore.setState({ me: null });
  now.mockRejectedValueOnce(new Error('꺼짐'));
  expect(await s().locate()).toBeNull();
});
