import AsyncStorage from '@react-native-async-storage/async-storage';

import { THEME_KEY, useThemeStore } from '../src/store/theme';
import { themeFor } from '../src/theme';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

beforeEach(async () => {
  await AsyncStorage.clear();
  useThemeStore.setState({ mode: 'white' });
});

it('기본은 화이트 테마(크림 바탕)', () => {
  expect(useThemeStore.getState().mode).toBe('white');
  expect(themeFor('white').bg).toBe('#FFF7EC');
});

it('다크 테마는 어두운 바탕·밝은 글자', () => {
  const t = themeFor('dark');
  expect(t.bg).not.toBe('#FFFFFF');
  expect(t.text).not.toBe(themeFor('white').text);
});

it('고른 테마는 기기에 남아 다시 켜도 그대로', async () => {
  await useThemeStore.getState().setMode('dark');
  useThemeStore.setState({ mode: 'white' });
  await useThemeStore.getState().hydrate();
  expect(useThemeStore.getState().mode).toBe('dark');
  expect(JSON.parse((await AsyncStorage.getItem(THEME_KEY))!)).toEqual({ mode: 'dark' });
});

it('예전 값(강조색)이나 모르는 값이면 화이트', async () => {
  await AsyncStorage.setItem(THEME_KEY, JSON.stringify({ accent: 'blue' }));
  await useThemeStore.getState().hydrate();
  expect(useThemeStore.getState().mode).toBe('white');
});
