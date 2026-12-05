import type { ExpoConfig } from 'expo/config';

// Google Maps Android 키는 커밋하지 않고 .env 의 GOOGLE_MAPS_API_KEY 로 넣는다(prebuild/run:android 때 읽음).
const config: ExpoConfig = {
  name: '맛캐스트',
  slug: 'matcast',
  version: '0.1.0',
  scheme: 'matcast',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.khamaeleon.matcast',
    infoPlist: { NSLocationWhenInUseUsageDescription: '근처 맛집을 보여주려고 위치를 사용해요' },
  },
  android: {
    package: 'com.khamaeleon.matcast',
    permissions: ['android.permission.ACCESS_COARSE_LOCATION', 'android.permission.ACCESS_FINE_LOCATION'],
    config: { googleMaps: { apiKey: process.env.GOOGLE_MAPS_API_KEY ?? '' } },
  },
  plugins: [
    'expo-router',
    'expo-status-bar',
    ['expo-location', { locationWhenInUsePermission: '근처 맛집을 보여주려고 위치를 사용해요' }],
    // MHz 와 같은 이유(worklets prefab 이 arm64 만 제공)로 arm64 만 빌드
    ['expo-build-properties', { android: { buildArchs: ['arm64-v8a'] } }],
  ],
  experiments: { typedRoutes: false },
};

export default config;
