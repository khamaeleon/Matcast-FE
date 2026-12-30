import { Platform, TurboModuleRegistry } from 'react-native';

/**
 * AdMob 은 네이티브 모듈이라 웹·Expo Go·예전 개발 빌드에는 없다. 없으면 광고를 아예 다루지 않는다.
 * iOS 는 앱 ID·추적 허용 팝업을 준비하지 않아 끈다. 앱 ID 는 app.config.ts.
 */
export const adsAvailable = Platform.OS === 'android' && TurboModuleRegistry.get('RNGoogleMobileAdsModule') != null;
