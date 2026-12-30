import AsyncStorage from '@react-native-async-storage/async-storage';

const mockPlayer = { isLoaded: true, play: jest.fn(), remove: jest.fn() };
const mockCreate = jest.fn(() => mockPlayer);
const mockMode = jest.fn(async (_mode: object) => {});
jest.mock('expo-audio', () => ({ createAudioPlayer: () => mockCreate(), setAudioModeAsync: (m: object) => mockMode(m) }));
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import { prepareSplashSound } from '../src/lib/splashSound';
import { SOUND_KEY, useSoundStore } from '../src/store/sound';

beforeEach(async () => {
  jest.clearAllMocks();
  mockPlayer.isLoaded = true;
  await AsyncStorage.clear();
});

it('무음 모드를 따르고 듣던 음악을 멈추지 않게 준비한 뒤, 부를 때 재생한다', async () => {
  const play = await prepareSplashSound();
  expect(mockMode).toHaveBeenCalledWith(expect.objectContaining({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }));
  expect(mockPlayer.play).not.toHaveBeenCalled();
  jest.useFakeTimers();
  play!();
  expect(mockPlayer.play).toHaveBeenCalledTimes(1);
  jest.runAllTimers();
  expect(mockPlayer.remove).toHaveBeenCalledTimes(1);
  jest.useRealTimers();
});

it("'시작 소리'를 끄면 다음에 켤 때 소리를 만들지 않는다", async () => {
  await useSoundStore.getState().setOn(false);
  expect(await AsyncStorage.getItem(SOUND_KEY)).toBe('0');
  expect(await prepareSplashSound()).toBeNull();
  expect(mockCreate).not.toHaveBeenCalled();
});

it('소리 파일이 늦으면 어긋난 소리 대신 조용히 넘어가고 치운다', async () => {
  mockPlayer.isLoaded = false;
  expect(await prepareSplashSound()).toBeNull();
  expect(mockPlayer.remove).toHaveBeenCalledTimes(1);
});

it('소리에 문제가 있어도 스플래시를 막지 않는다', async () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  mockMode.mockRejectedValueOnce(new Error('x'));
  expect(await prepareSplashSound()).toBeNull();
  warn.mockRestore();
});
