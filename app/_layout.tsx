import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useLocationStore } from '../src/store/location';
import { usePlacesStore } from '../src/store/places';
import { useSavedStore } from '../src/store/saved';

/** 앱 시작 시 한 번: 가게 데이터, 저장 기록, 내 위치 */
export default function RootLayout() {
  useEffect(() => {
    usePlacesStore.getState().load();
    useSavedStore.getState().hydrate();
    useLocationStore.getState().locate();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="place/[id]" />
      </Stack>
    </SafeAreaProvider>
  );
}
