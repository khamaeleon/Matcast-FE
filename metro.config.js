const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

/**
 * 웹 빌드에서만 앱 전용 네이티브 패키지(AdMob)를 빈 모듈로 바꾼다.
 * Metro 는 조건문 안의 require 도 번들에 넣기 때문에, 이렇게 하지 않으면 웹 번들이 깨진다(MHz-FE 와 같은 방식).
 */
const NATIVE_ONLY = 'react-native-google-mobile-ads';

config.resolver.resolveRequest = (context, moduleName, platform) =>
  platform === 'web' && (moduleName === NATIVE_ONLY || moduleName.startsWith(`${NATIVE_ONLY}/`))
    ? { type: 'empty' }
    : context.resolveRequest(context, moduleName, platform);

module.exports = config;
