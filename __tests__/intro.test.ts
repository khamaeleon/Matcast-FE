import AsyncStorage from '@react-native-async-storage/async-storage';

import { INTRO_KEY, useIntroStore } from '../src/store/intro';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

beforeEach(async () => {
  await AsyncStorage.clear();
  useIntroStore.setState({ seen: null });
});

it('처음엔 안 본 상태, 확인 전엔 null', async () => {
  expect(useIntroStore.getState().seen).toBeNull();
  await useIntroStore.getState().hydrate();
  expect(useIntroStore.getState().seen).toBe(false);
});

it('시작하기를 누르면 본 것으로 기록되고 다시 켜도 안 보인다', async () => {
  await useIntroStore.getState().finish();
  useIntroStore.setState({ seen: null });
  await useIntroStore.getState().hydrate();
  expect(useIntroStore.getState().seen).toBe(true);
  expect(await AsyncStorage.getItem(INTRO_KEY)).toBe('1');
});
