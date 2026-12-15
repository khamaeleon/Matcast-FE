import { Platform } from 'react-native';

/**
 * 어드민 휴대폰 미리보기(웹 버전을 `?preview=1` 로 연 경우). MHz-FE src/preview.ts 와 같은 방식.
 * - 첫 실행 소개 화면을 건너뛴다(기기에 '봤음'을 저장하지 않는다)
 * - 내 위치를 묻지 않는다(어드민 작업 중 위치 권한 창이 뜨지 않게) — 지도는 기본 위치(서울 시청)
 * 주소는 앱 시작 때 한 번 읽는다(화면을 옮기면 주소의 ?preview 가 사라지므로).
 */
export function parsePreview(search: string): boolean {
  return new URLSearchParams(search).get('preview') === '1';
}

export const isPreview = Platform.OS === 'web' && typeof window !== 'undefined' && parsePreview(window.location.search);
