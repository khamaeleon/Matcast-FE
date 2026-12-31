import type { ExpoConfig } from 'expo/config';

// 지도는 카카오맵 JavaScript SDK(WebView). JS 키는 .env 의 EXPO_PUBLIC_KAKAO_JS_KEY.
// EAS 클라우드 빌드는 .env 를 올리지 않으므로 EAS 환경변수로 넣어야 한다(CLAUDE.md '빌드').
// 빠뜨리면 지도가 비고 맛집은 '불러오지 못했어요'인 APK 가 조용히 나오므로 EAS 빌드에서는 바로 실패시킨다.
if (process.env.EAS_BUILD) {
  for (const name of ['EXPO_PUBLIC_KAKAO_JS_KEY', 'EXPO_PUBLIC_API_URL']) {
    if (!process.env[name]) throw new Error(`EAS 빌드에 ${name} 환경변수가 없어요 (eas env:create)`);
  }
}

// AdMob 앱 ID('matcast' Android). 비밀값이 아니다(APK 에 그대로 들어감). 없으면 앱이 켜지자마자 꺼진다. 광고 단위 ID 는 어드민 '광고 관리'.
const ADMOB_ANDROID_APP_ID = 'ca-app-pub-9915958496688455~4130073695';

const config: ExpoConfig = {
  name: '맛캐스트',
  slug: 'matcast',
  version: '1.0.8',
  scheme: 'matcast',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic', // 앱 색은 MY 탭의 화이트·다크 설정을 따른다
  // 아이콘·스플래시는 로고 원본 src/art/logo.ts 에서 scripts/make-icons.mjs 로 만든다
  icon: './assets/icon.png',
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.khamaeleon.matcast',
    infoPlist: { NSLocationWhenInUseUsageDescription: '근처 맛집을 보여주려고 위치를 사용해요' },
  },
  android: {
    package: 'com.khamaeleon.matcast',
    versionCode: 17,
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      monochromeImage: './assets/monochrome-icon.png',
      backgroundColor: '#FFC93C', // src/art/logo.ts LOGO_BG
    },
    permissions: ['android.permission.ACCESS_COARSE_LOCATION', 'android.permission.ACCESS_FINE_LOCATION'],
    // 후기 사진은 시스템 사진 고르기로 받는다 — 저장소를 읽고 쓰는 권한이 필요 없다
    blockedPermissions: ['android.permission.READ_EXTERNAL_STORAGE', 'android.permission.WRITE_EXTERNAL_STORAGE'],
  },
  plugins: [
    'expo-router',
    'expo-status-bar',
    // 제목·가게 이름 글꼴(Jua, SIL OFL). 앱에 심어 첫 화면부터 바로 보인다. 웹은 app/_layout.tsx 에서 불러온다
    ['expo-font', { android: { fonts: [{ fontFamily: 'Jua', fontDefinitions: [{ path: './assets/fonts/Jua-Regular.ttf', weight: 400 }] }] }, ios: { fonts: ['./assets/fonts/Jua-Regular.ttf'] } }],
    // 꺼진 텔레비전. 이어서 움직이는 스플래시가 나온다 — imageWidth 는 src/art/logo.ts 의 SPLASH_LOGO 와 같게
    ['expo-splash-screen', { image: './assets/splash-icon.png', imageWidth: 180, backgroundColor: '#FFC93C' }],
    // 스플래시 소리만 낸다 — 마이크·백그라운드 재생 권한은 넣지 않는다
    ['expo-audio', { microphonePermission: false, recordAudioAndroid: false, enableBackgroundPlayback: false }],
    // 로그인 토큰 보관. 얼굴 인식은 쓰지 않는다
    ['expo-secure-store', { faceIDPermission: false }],
    // 사진첩에서 고르기만 한다 — 카메라·마이크 권한은 넣지 않는다
    ['expo-image-picker', { photosPermission: '후기에 올릴 사진을 고르려고 사진첩을 열어요', cameraPermission: false, microphonePermission: false }],
    ['expo-location', { locationWhenInUsePermission: '근처 맛집을 보여주려고 위치를 사용해요' }],
    // iOS 는 광고를 끄지만(src/ads/config.ts) 앱 ID 가 없으면 앱이 꺼져서 구글 테스트 앱 ID 를 둔다
    ['react-native-google-mobile-ads', { androidAppId: ADMOB_ANDROID_APP_ID, iosAppId: 'ca-app-pub-3940256099942544~1458002511' }],
    // MHz 와 같은 이유(worklets prefab 이 arm64 만 제공)로 arm64 만 빌드
    // extraProguardRules: 광고 SDK 가 쓰는 WorkManager(Room 2.2.5)의 DB 생성자를 R8 이 지우면 릴리스 앱이 켜지자마자 꺼진다
    ['expo-build-properties', { android: { buildArchs: ['arm64-v8a'], extraProguardRules: '-keep class * extends androidx.room.RoomDatabase { <init>(); }' } }],
  ],
  web: { favicon: './assets/favicon.png', output: 'single', bundler: 'metro' },
  // 웹 버전은 https://matcast.adpilot.co.kr/ (도메인 루트). 경로 아래에서 서비스할 때만 웹 빌드에 EXPO_WEB_BASE_URL(예: /web)을 준다.
  // 앱(APK) 빌드에는 영향 없음
  experiments: { typedRoutes: false, ...(process.env.EXPO_WEB_BASE_URL ? { baseUrl: process.env.EXPO_WEB_BASE_URL } : {}) },
};

export default config;
