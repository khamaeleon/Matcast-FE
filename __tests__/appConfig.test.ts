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
