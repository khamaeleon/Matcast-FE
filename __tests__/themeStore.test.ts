import AsyncStorage from '@react-native-async-storage/async-storage';

import { ACCENTS, THEME_KEY, useThemeStore } from '../src/store/theme';
import { themeFor } from '../src/theme';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

beforeEach(async () => {
  await AsyncStorage.clear();
  useThemeStore.setState({ accent: 'orange' });
});

it('기본은 흰 바탕 + 주황 강조색', () => {
  const t = themeFor('orange');
  expect(t.bg).toBe('#FFFFFF');
  expect(t.accent).toBe(ACCENTS.orange.accent);
});

it('테마 색을 고르면 강조색만 바뀌고, 기기에 남아 다시 켜도 그대로', async () => {
  await useThemeStore.getState().setAccent('blue');
  expect(themeFor(useThemeStore.getState().accent).accent).toBe(ACCENTS.blue.accent);
  useThemeStore.setState({ accent: 'orange' });
  await useThemeStore.getState().hydrate();
  expect(useThemeStore.getState().accent).toBe('blue');
  expect(JSON.parse((await AsyncStorage.getItem(THEME_KEY))!)).toEqual({ accent: 'blue' });
});

it('모르는 값이 저장돼 있으면 기본(주황)', async () => {
  await AsyncStorage.setItem(THEME_KEY, JSON.stringify({ accent: 'rainbow' }));
  await useThemeStore.getState().hydrate();
  expect(useThemeStore.getState().accent).toBe('orange');
});
