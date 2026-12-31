const load = () => {
  jest.resetModules();
  return require('../app.config').default;
};

afterEach(() => {
  delete process.env.EAS_BUILD;
  delete process.env.EXPO_PUBLIC_KAKAO_JS_KEY;
  delete process.env.EXPO_PUBLIC_API_URL;
});

it('EAS 빌드에서 지도 키나 서버 주소가 없으면 바로 실패한다', () => {
  process.env.EAS_BUILD = 'true';
  process.env.EXPO_PUBLIC_API_URL = 'https://matcast.api.adpilot.co.kr';
  expect(load).toThrow(/EXPO_PUBLIC_KAKAO_JS_KEY/);
  process.env.EXPO_PUBLIC_KAKAO_JS_KEY = 'k';
  delete process.env.EXPO_PUBLIC_API_URL;
  expect(load).toThrow(/EXPO_PUBLIC_API_URL/);
});

it('EAS 빌드에서 둘 다 있으면 통과하고 구글 지도 설정은 없다', () => {
  process.env.EAS_BUILD = 'true';
  process.env.EXPO_PUBLIC_KAKAO_JS_KEY = 'k';
  process.env.EXPO_PUBLIC_API_URL = 'https://x';
  expect(load().android.config?.googleMaps).toBeUndefined();
});

it('로컬 개발에서는 키가 없어도 설정을 읽을 수 있다', () => {
  expect(load).not.toThrow();
});

it('아이콘·시스템 스플래시의 바탕색과 크기는 움직이는 스플래시와 같다(다르면 이어질 때 튄다)', () => {
  const config = load();
  const { LOGO_BG, SPLASH_LOGO } = require('../src/art/logo');
  const splash = config.plugins.find((p: unknown) => Array.isArray(p) && p[0] === 'expo-splash-screen')[1];
  expect(config.android.adaptiveIcon.backgroundColor).toBe(LOGO_BG);
  expect(splash).toMatchObject({ backgroundColor: LOGO_BG, imageWidth: SPLASH_LOGO });
});

it('사진 고르기 때문에 카메라·마이크·저장소 권한이 늘지 않는다', () => {
  const config = load();
  const picker = config.plugins.find((p: unknown) => Array.isArray(p) && p[0] === 'expo-image-picker')[1];
  expect(picker).toMatchObject({ cameraPermission: false, microphonePermission: false });
  expect(config.android.blockedPermissions).toEqual(expect.arrayContaining(['android.permission.READ_EXTERNAL_STORAGE', 'android.permission.WRITE_EXTERNAL_STORAGE']));
});
