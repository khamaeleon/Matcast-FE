import type { ExpoConfig } from 'expo/config';

// 지도는 카카오맵 JavaScript SDK(WebView). JS 키는 .env 의 EXPO_PUBLIC_KAKAO_JS_KEY.
// EAS 클라우드 빌드는 .env 를 올리지 않으므로 EAS 환경변수로 넣어야 한다(CLAUDE.md '빌드').
// 빠뜨리면 지도가 비고 맛집은 '불러오지 못했어요'인 APK 가 조용히 나오므로 EAS 빌드에서는 바로 실패시킨다.
if (process.env.EAS_BUILD) {
  for (const name of ['EXPO_PUBLIC_KAKAO_JS_KEY', 'EXPO_PUBLIC_API_URL']) {
    if (!process.env[name]) throw new Error(`EAS 빌드에 ${name} 환경변수가 없어요 (eas env:create)`);
  }
}

const config: ExpoConfig = {
  name: '맛캐스트',
  slug: 'matcast',
  version: '0.1.0',
  scheme: 'matcast',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic', // 앱 색은 MY 탭의 화이트·다크 설정을 따른다
  // 아이콘·스플래시 마크는 scripts/make-icons.py 로 만든다(assets/design/*.svg, ChatGPT 시안을 벡터로 옮김)
  icon: './assets/icon.png',
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.khamaeleon.matcast',
    infoPlist: { NSLocationWhenInUseUsageDescription: '근처 맛집을 보여주려고 위치를 사용해요' },
  },
  android: {
    package: 'com.khamaeleon.matcast',
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      monochromeImage: './assets/monochrome-icon.png',
      backgroundColor: '#FF7A1F', // theme.ts brand
    },
    permissions: ['android.permission.ACCESS_COARSE_LOCATION', 'android.permission.ACCESS_FINE_LOCATION'],
  },
  plugins: [
    'expo-router',
    'expo-status-bar',
    ['expo-splash-screen', { image: './assets/splash-icon.png', imageWidth: 200, backgroundColor: '#FF7A1F' }],
    ['expo-location', { locationWhenInUsePermission: '근처 맛집을 보여주려고 위치를 사용해요' }],
    // MHz 와 같은 이유(worklets prefab 이 arm64 만 제공)로 arm64 만 빌드
    ['expo-build-properties', { android: { buildArchs: ['arm64-v8a'] } }],
  ],
  web: { favicon: './assets/favicon.png' },
  experiments: { typedRoutes: false },
};

export default config;
