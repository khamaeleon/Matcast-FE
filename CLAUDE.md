# 맛캐스트(Matcast, 가칭) — Frontend

방송 맛집 모음집 지도 앱. 지금 있는 곳 근처의 방송 맛집(첫 프로그램: 유튜브 「또간집」)을 지도 핀으로 보여 준다. React Native(Expo SDK 58).

- 설계·구현 계획: Matcast-BE `docs/superpowers/` (specs/2026-12-05-matcast-design.md, plans/2026-12-05-matcast-mvp.md)
- 백엔드: https://github.com/khamaeleon/Matcast-BE — `GET /places`
- 구조와 스펙은 MHz-FE(khamaeleon/MHz-FE)를 따른다: expo-router, TypeScript, zustand, AsyncStorage, `EXPO_PUBLIC_API_URL`.
- 사용자는 한국어로 소통한다. 답변·커밋 메시지·주석은 한국어.

## 작업 규칙

- 가게(Place)가 중심 단위. 한 가게가 여러 프로그램에 나오면 프로그램 뱃지(`ProgramBadges`)로 보여 준다. 그룹핑은 서버가 한다.
- 이후 붙일 것: 가게 댓글, 프로그램별 영상 링크/재생, 어드민 입력 데이터.
- 이미지 생성(앱 아이콘 — 레이더 콘셉트 등)은 ChatGPT 에 넘긴다(MHz-FE 방식).
- 파일명에 `.native` `.ios` `.android` `.web` 을 붙이지 않는다(Metro 플랫폼 파일로 오인).
- RN 0.88 에는 `StyleSheet.absoluteFillObject` 가 없다. `StyleSheet.absoluteFill` 만 쓴다.
- Android 우선. iOS 는 아직 확인하지 않는다.
- `npx expo install` 은 작업 공간에서 api.expo.dev 가 막혀 있어 `expo/bundledNativeModules.json` 의 버전으로 직접 설치했다.

## 실행

```bash
cp .env.example .env        # GOOGLE_MAPS_API_KEY 채우기
npx expo run:android --device   # 개발 빌드 (react-native-maps 는 Expo Go 대신 개발 빌드 기준)
npm test                    # jest-expo (거리·링크·캐시)
npm run typecheck
```

## 빌드 (EAS)

EAS 클라우드 빌드는 `.env` 를 올리지 않는다. 처음 한 번 EAS 환경변수로 넣는다(없으면 `app.config.ts` 가 빌드를 멈춘다):

```bash
eas env:create --environment preview --name EXPO_PUBLIC_API_URL --value https://matcast.api.adpilot.co.kr --visibility plaintext
eas env:create --environment preview --name GOOGLE_MAPS_API_KEY --value <키> --visibility sensitive
# production 도 같은 방식
```
