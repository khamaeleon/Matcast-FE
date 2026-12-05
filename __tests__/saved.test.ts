import AsyncStorage from '@react-native-async-storage/async-storage';

import { SAVED_KEY, useSavedStore } from '../src/store/saved';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

beforeEach(async () => {
  await AsyncStorage.clear();
  useSavedStore.setState({ saved: [], visited: [], radiusM: 1000, hydrated: false });
});

it('저장·가봤어요는 토글되고 기기에 남는다', async () => {
  const s = useSavedStore.getState();
  await s.toggle('saved', 7);
  await s.toggle('visited', 7);
  await s.toggle('saved', 9);
  await useSavedStore.getState().toggle('saved', 7);
  expect(useSavedStore.getState()).toMatchObject({ saved: [9], visited: [7] });
  expect(JSON.parse((await AsyncStorage.getItem(SAVED_KEY))!)).toEqual({ saved: [9], visited: [7], radiusM: 1000 });
});

it('기본 반경을 바꾸고, 다시 켜면 저장된 값을 읽는다', async () => {
  await useSavedStore.getState().setRadius(3000);
  useSavedStore.setState({ saved: [], visited: [], radiusM: 1000, hydrated: false });
  await useSavedStore.getState().hydrate();
  expect(useSavedStore.getState()).toMatchObject({ radiusM: 3000, hydrated: true });
});

it('깨진 저장값이면 기본값으로', async () => {
  await AsyncStorage.setItem(SAVED_KEY, '{oops');
  await useSavedStore.getState().hydrate();
  expect(useSavedStore.getState()).toMatchObject({ saved: [], visited: [], radiusM: 1000, hydrated: true });
});

it('반경 필터는 기본으로 켜져 있고, 끄고 켤 수 있지만 기기에 저장하지는 않는다', async () => {
  expect(useSavedStore.getState().radiusOn).toBe(true);
  useSavedStore.getState().setRadiusOn(false);
  expect(useSavedStore.getState().radiusOn).toBe(false);
  await useSavedStore.getState().toggle('saved', 1);
  expect(JSON.parse((await AsyncStorage.getItem(SAVED_KEY))!)).not.toHaveProperty('radiusOn');
  useSavedStore.getState().setRadiusOn(true);
});
