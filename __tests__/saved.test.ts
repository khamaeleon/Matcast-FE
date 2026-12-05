import AsyncStorage from '@react-native-async-storage/async-storage';

import { SAVED_KEY, useSavedStore } from '../src/store/saved';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

beforeEach(async () => {
  await AsyncStorage.clear();
  useSavedStore.setState({ saved: [], visited: [], hydrated: false });
});

it('저장·가봤어요는 토글되고 기기에 남는다', async () => {
  const s = useSavedStore.getState();
  await s.toggle('saved', 7);
  await s.toggle('visited', 7);
  await s.toggle('saved', 9);
  await useSavedStore.getState().toggle('saved', 7);
  expect(useSavedStore.getState()).toMatchObject({ saved: [9], visited: [7] });
  expect(JSON.parse((await AsyncStorage.getItem(SAVED_KEY))!)).toEqual({ saved: [9], visited: [7] });
});

it('예전에 저장한 값(반경 포함)도 읽는다 — 반경은 버린다', async () => {
  await AsyncStorage.setItem(SAVED_KEY, JSON.stringify({ saved: [3], visited: [], radiusM: 3000 }));
  await useSavedStore.getState().hydrate();
  expect(useSavedStore.getState()).toMatchObject({ saved: [3], visited: [], hydrated: true });
  expect(useSavedStore.getState()).not.toHaveProperty('radiusM');
});

it('깨진 저장값이면 기본값으로', async () => {
  await AsyncStorage.setItem(SAVED_KEY, '{oops');
  await useSavedStore.getState().hydrate();
  expect(useSavedStore.getState()).toMatchObject({ saved: [], visited: [], hydrated: true });
});
