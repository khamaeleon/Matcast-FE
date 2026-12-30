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
  version: '1.0.0',
  scheme: 'matcast',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic', // 앱 색은 MY 탭의 화이트·다크 설정을 따른다
  // 아이콘·스플래시는 승인 시안 원본에서 scripts/make-icons.mjs로 만든다(캐릭터 재해석 금지)
  icon: './assets/icon.png',
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.khamaeleon.matcast',
    infoPlist: { NSLocationWhenInUseUsageDescription: '근처 맛집을 보여주려고 위치를 사용해요' },
  },
  android: {
    package: 'com.khamaeleon.matcast',
    versionCode: 5,
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      monochromeImage: './assets/monochrome-icon.png',
      backgroundColor: '#FF7A1F', // theme.ts brand(귤색)
    },
    permissions: ['android.permission.ACCESS_COARSE_LOCATION', 'android.permission.ACCESS_FINE_LOCATION'],
  },
  plugins: [
    'expo-router',
    'expo-status-bar',
    // 제목·가게 이름 글꼴(Jua, SIL OFL). 앱에 심어 첫 화면부터 바로 보인다. 웹은 app/_layout.tsx 에서 불러온다
    ['expo-font', { android: { fonts: [{ fontFamily: 'Jua', fontDefinitions: [{ path: './assets/fonts/Jua-Regular.ttf', weight: 400 }] }] }, ios: { fonts: ['./assets/fonts/Jua-Regular.ttf'] } }],
    ['expo-splash-screen', { image: './assets/splash-icon.png', imageWidth: 200, backgroundColor: '#FF7A1F' }],
    ['expo-location', { locationWhenInUsePermission: '근처 맛집을 보여주려고 위치를 사용해요' }],
    // MHz 와 같은 이유(worklets prefab 이 arm64 만 제공)로 arm64 만 빌드
    ['expo-build-properties', { android: { buildArchs: ['arm64-v8a'] } }],
  ],
  web: { favicon: './assets/favicon.png', output: 'single', bundler: 'metro' },
  // 웹 버전은 https://matcast.adpilot.co.kr/ (도메인 루트). 경로 아래에서 서비스할 때만 웹 빌드에 EXPO_WEB_BASE_URL(예: /web)을 준다.
  // 앱(APK) 빌드에는 영향 없음
  experiments: { typedRoutes: false, ...(process.env.EXPO_WEB_BASE_URL ? { baseUrl: process.env.EXPO_WEB_BASE_URL } : {}) },
};

export default config;
