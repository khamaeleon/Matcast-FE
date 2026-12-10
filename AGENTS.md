# 맛캐스트(Matcast, 가칭) — Frontend

방송 맛집 모음집 지도 앱. 지금 있는 곳 근처의 방송 맛집을 지도 핀으로 보여 준다. React Native(Expo SDK 58, RN 0.88), Android 우선.

- 진행 상황·남은 확인·정해 둔 것: Matcast-BE `docs/handoff.md` — 작업을 시작하면 먼저 읽는다
- 설계·구현 계획: Matcast-BE `docs/superpowers/` (specs/2026-12-05-matcast-design.md, plans/2026-12-05-matcast-mvp.md)
- 백엔드: https://github.com/khamaeleon/Matcast-BE — `GET /places`, `/programs`, `/places/:id/details`
- 구조와 스펙은 MHz-FE(khamaeleon/MHz-FE)를 따른다: expo-router, TypeScript, zustand, AsyncStorage, `EXPO_PUBLIC_API_URL`.
- 사용자는 한국어로 소통한다. 답변·커밋 메시지·주석은 한국어.

## 명령

```bash
cp .env.example .env            # EXPO_PUBLIC_KAKAO_JS_KEY 채우기
npx expo run:android --device   # 개발 빌드
npm test                        # jest-expo (거리·링크·캐시·지도 메시지 등)
npm run typecheck               # tsc --noEmit
npm run build:apk               # (Mac) 릴리스 APK → dist/matcast-<버전>-release.apk (git 제외)
```

## 화면 구조

- `app/(tabs)/` 하단 탭: `index`(지도) · `list`(목록, 20곳씩 페이징) · `programs`(프로그램 카드 → 회차 → 가게) · `my`(가고 싶은 곳·가봤어요·설정)
- `app/place/[id].tsx` 가게 상세. 내용은 `src/components/PlaceDetail.tsx` 로, 지도 탭의 끌어올리는 시트(`DragSheet`)도 같은 내용을 쓴다
- `app/intro.tsx` 첫 실행 소개 화면(한 번만, `src/store/intro`). 위치 권한은 여기서 '시작하기'를 누른 뒤에 묻는다
- 상태: `src/store/places`(서버 데이터+캐시) · `location`(내 위치·권한) · `saved`(저장·가봤어요, 기기에만) · `theme`(화이트·다크) · `intro`(소개 화면 봤는지)
- API 호출은 `src/api/`, 거리·필터·회차·링크 등 순수 로직은 `src/lib/`(테스트는 `__tests__/`)

## 디자인

- 색·글자 크기·모서리는 `src/theme.ts` 한 곳에. 화면 코드에 색 값을 직접 쓰지 않는다. 테마는 화이트·다크 두 가지, MY 탭에서 고른다(기기에 저장, 기본 화이트).
- 시안: 디자인 캔버스 「맛캐스트 앱 메뉴·화면 시안」. 지금 디자인은 시안 E(굵은 잉크색 글씨 + 메인색 주황 #FF7A1F, 지도 위에 떠 있는 흰 카드). 메인색(`brand`)은 채우는 데만, 그 위 글자는 `onBrand`(잉크).
- 프로그램 아이콘은 `src/lib/programIcons.ts`(선 SVG path). 없는 프로그램은 첫 글자로 보인다 — 프로그램을 늘리면 여기에 추가.
- 아이콘·스플래시: 마크(지도 핀 + 방송 전파, ChatGPT 시안을 벡터로 옮김)를 `scripts/make-icons.py` 가 `assets/design/*.svg` → `assets/*.png` 로 만든다. 스플래시·적응형 아이콘 배경은 brand 주황. 바꾸면 `npx expo prebuild --clean` 후 빌드해야 보인다. 소개 화면 배경 `assets/intro-map.png` 는 ChatGPT 생성 골목 지도 선화(검은 선+투명, 앱에서 tintColor 로 옅게). 원본은 `assets/design/chatgpt-*.png`.
- 이미지 생성(앱 아이콘 등)은 ChatGPT 에 넘긴다(MHz-FE 방식).

## 작업 규칙

- 가게(Place)가 중심 단위. 한 가게가 여러 프로그램에 나오면 프로그램 뱃지(`ProgramBadges`)로 보여 준다. 그룹핑은 서버가 한다.
- 지도는 카카오맵 JavaScript SDK 를 WebView 로 띄운다(`src/components/KakaoMap.tsx`, `src/lib/kakaoMap.ts`). SDK 는 카카오 [플랫폼 > Web] 에 등록한 도메인에서만 동작해서 WebView baseUrl 을 `https://matcast.api.adpilot.co.kr` 로 둔다.
- 파일명에 `.native` `.ios` `.android` `.web` 을 붙이지 않는다(Metro 플랫폼 파일로 오인).
- RN 0.88 에는 `StyleSheet.absoluteFillObject` 가 없다. `StyleSheet.absoluteFill` 만 쓴다.
- Android 우선. iOS 는 아직 확인하지 않는다.
- `npx expo install` 이 api.expo.dev 에 닿지 않으면 `expo/bundledNativeModules.json` 의 버전으로 직접 설치한다.

## 테스트 APK

`npm run build:apk` → 어드민(`https://matcast.api.adpilot.co.kr/admin`) 'APK 배포' 탭에 올리면 `https://matcast.api.adpilot.co.kr/download` 에서 받는다. 버전은 `package.json`·`app.config.ts` 를 같이 올린다.

## 빌드 (EAS)

EAS 클라우드 빌드는 `.env` 를 올리지 않는다. 처음 한 번 EAS 환경변수로 넣는다(없으면 `app.config.ts` 가 빌드를 멈춘다):

```bash
eas env:create --environment preview --name EXPO_PUBLIC_API_URL --value https://matcast.api.adpilot.co.kr --visibility plaintext
eas env:create --environment preview --name EXPO_PUBLIC_KAKAO_JS_KEY --value <카카오 JS 키> --visibility plaintext
# production 도 같은 방식
```
