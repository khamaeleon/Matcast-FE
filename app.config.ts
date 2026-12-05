import type { ExpoConfig } from 'expo/config';

// Google Maps Android 키는 커밋하지 않고 .env 의 GOOGLE_MAPS_API_KEY 로 넣는다(prebuild/run:android 때 읽음).
// EAS 클라우드 빌드는 .env 를 올리지 않으므로 EAS 환경변수로 넣어야 한다(CLAUDE.md '빌드').
// 빠뜨리면 지도는 회색, 맛집은 '불러오지 못했어요'인 APK 가 조용히 나오므로 EAS 빌드에서는 바로 실패시킨다.
if (process.env.EAS_BUILD) {
  for (const name of ['GOOGLE_MAPS_API_KEY', 'EXPO_PUBLIC_API_URL']) {
    if (!process.env[name]) throw new Error(`EAS 빌드에 ${name} 환경변수가 없어요 (eas env:create)`);
  }
}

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
