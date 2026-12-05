const load = () => {
  jest.resetModules();
  return require('../app.config').default;
};

afterEach(() => {
  delete process.env.EAS_BUILD;
  delete process.env.GOOGLE_MAPS_API_KEY;
  delete process.env.EXPO_PUBLIC_API_URL;
});

it('EAS 빌드에서 지도 키나 서버 주소가 없으면 바로 실패한다', () => {
  process.env.EAS_BUILD = 'true';
  process.env.EXPO_PUBLIC_API_URL = 'https://matcast.api.adpilot.co.kr';
  expect(load).toThrow(/GOOGLE_MAPS_API_KEY/);
  process.env.GOOGLE_MAPS_API_KEY = 'k';
  delete process.env.EXPO_PUBLIC_API_URL;
  expect(load).toThrow(/EXPO_PUBLIC_API_URL/);
});

it('EAS 빌드에서 둘 다 있으면 지도 키가 들어간다', () => {
  process.env.EAS_BUILD = 'true';
  process.env.GOOGLE_MAPS_API_KEY = 'k';
  process.env.EXPO_PUBLIC_API_URL = 'https://x';
  expect(load().android.config.googleMaps.apiKey).toBe('k');
});

it('로컬 개발에서는 키가 없어도 설정을 읽을 수 있다', () => {
  expect(load).not.toThrow();
});
