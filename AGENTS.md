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
npm run apk -- 1.0.12          # (Mac) 버전 맞춤 → 릴리스 APK → dist/matcast-1.0.12-release.apk (git 제외)
```

## 화면 구조

- `app/(tabs)/` 하단 탭: `index`(지도) · `list`(목록, 20곳씩 페이징) · `programs`(프로그램 카드 → 회차 → 가게) · `my`(가고 싶은 곳·가봤어요·설정)
- 하단 탭 바는 화면 가장자리에서 띄운 둥근 막대(`src/components/FloatingTabBar.tsx` — 좌우 14·아래 12px 여백, 둥근 모서리, 그림자). 누르면 메인색 원이 퍼지고(`android_ripple`, 안드로이드 기본 물결이라 지연 없음), 고른 탭은 아이콘·이름이 메인색(`brand`)으로 바로 바뀐다. 탭 바 둘레(여백)는 지도 탭에서만 비워 지도가 보이고, 다른 탭은 테마 바탕색(`bg`)으로 채운다. 지도 탭에서 가게 상세 시트(절반·전체)가 열린 동안은 탭 바를 아래로 내려 숨기고 시트가 화면 끝까지 쓴다(화면이 `tabBarStyle: { display: 'none' }` 를 주면 `FloatingTabBarHost` 가 숨김). 2026-12-11 '홈 파인 탭 바'(귤색 원이 솟고 윗면이 파이는 효과, Lucian #041)를 넣었다가 탭을 옮길 때 바뀌는 게 늦어 보인다는 의견으로 뺐다. 탭 바는 화면 위에 떠 있으므로 **각 탭 화면은 아래에 `TAB_BAR_HEIGHT` 여백**을 둔다. 지도 탭은 카드·시트를 탭 바 위 영역(`areaH`)에서 계산한다.
- `app/place/[id].tsx` 가게 상세. 내용은 `src/components/PlaceDetail.tsx` 로, 지도 탭의 끌어올리는 시트(`DragSheet`)도 같은 내용을 쓴다
- `app/intro.tsx` 첫 실행 소개 화면(한 번만, `src/store/intro`). 위치 권한은 여기서 '시작하기'를 누른 뒤에 묻는다
- 상태: `src/store/places`(서버 데이터+캐시) · `location`(내 위치·권한) · `saved`(저장·가봤어요, 기기에만) · `theme`(화이트·다크) · `intro`(소개 화면 봤는지)
- API 호출은 `src/api/`, 거리·필터·회차·링크 등 순수 로직은 `src/lib/`(테스트는 `__tests__/`)

## 디자인

- 색·글자 크기·모서리는 `src/theme.ts` 한 곳에. 화면 코드에 색 값을 직접 쓰지 않는다. 테마는 화이트·다크 두 가지, MY 탭에서 고른다(기기에 저장, 기본 화이트).
- 지금 디자인: 배치는 시안 C '방송 편성표' + 시안 A 의 카드 넘기기(2026-12-10), 색은 '간장 브라운 + 귤색'(2026-12-11 — 검정·흰색만으로는 음식 앱답지 않다는 의견). 채널 바·글자는 간장 갈색(#3B2A21), 바탕은 크림(#FFF7EC)·카드는 흰색, 메인색(`brand`)은 귤색(#FF7A1F) — 핀·주요 버튼을 채우는 데만, 그 위 글자·아이콘은 `onBrand`(흰색, 12-11 갈색에서 바꿈). 1등은 빨강(#D7262E), ON AIR 점은 귤색, 고른 카테고리 알약은 귤색 바탕 + 흰 글자.
- 프로그램별 색(서버 `programs.color`)은 이름 배지의 테두리·글자에만 쓴다(2026-12-11). 지도 핀·카테고리 알약·버튼은 메인색 한 색 — 17개 색이 지도 위에 섞이면 알록달록하고 지도 도로·공원 색과 겹친다.
- 지도 탭: 위는 `ChannelBar` — 갈색 검색 막대(ON AIR + 검색, 하단 탭 바처럼 띄운 둥근 막대 + 그림자) 아래에 카테고리(프로그램)를 하나씩 떠 있는 알약(작은 그림자, 고르면 귤색)으로 옆으로 넘겨 고른다. 검색창에 치는 동안엔 알약 자리에 검색 후보. 여백·모서리·그림자 값은 `theme.ts` 의 `floatBar`·`floatBarShadow` 를 검색 막대와 하단 탭 바가 같이 쓴다. 아래는 가까운 가게 카드 넘기기(`PlaceCarousel`, 기준점에서 가까운 20곳 — `src/lib/carousel.ts`). 카드를 넘기면 그 가게 선택 + 지도 이동(`panTo`), 핀을 누르면 그 카드로. 카드를 누르거나 고른 핀을 다시 누르면 상세 시트가 절반으로 열린다. 시트(`DragSheet`, 계산은 `src/lib/sheet.ts`)는 닫힘·절반·전체 세 높이에 멈춘다 — 손을 따라오고, 놓는 속도로 0.2초 뒤를 내다봐 가까운 높이로 스프링, 끝을 넘기면 고무줄, 손잡이를 누르면 한 단계씩, 전체일수록 뒤 지도가 작아지며 어두워짐, 안드로이드 뒤로 가기는 한 단계 내림(Lucian UX/UI Prompt #336 동작, MIT). 절반일 때 고른 가게는 채널 바와 시트 사이 가운데로(`focusAbove`). 처음 열 때·내 위치 버튼은 내 위치 + 가까운 5곳이 한 화면에(`fitTo`). 검색·채널 결과가 비면 카드 자리에 `EmptyResults` — '이 조건을 빼면 몇 곳'을 미리 센 버튼(`relaxSuggestions`: 검색어 단어 하나로·끝을 줄여서 → 채널 빼기 → 검색어 지우기 순, Lucian #092 동작). 목록 탭도 같은 카드. 채널 바 검색은 치는 동안 아래로 후보가 펼쳐진다(`SuggestList`, 계산은 `src/lib/suggest.ts` — 고른 채널 안에서 가게 3·지역 1·메뉴 1, 검색어로 시작하는 것부터, 일치 글자 굵게, Lucian #429 동작). 가게를 고르면 검색어를 비우고 그 가게로 가서 상세를 절반으로, 지역·메뉴를 고르면 그 말로 검색. 핀은 귤색 원 + 흰 프로그램 아이콘, 1등은 빨간 점(`src/lib/kakaoMap.ts`).
- 방송사·채널 **로고는 쓰지 않는다**(상표·저작물 — 설계 문서 '채널 썸네일·로고는 앱에 넣지 않음'). 모양·글자를 따라 그리고 색만 바꾸는 것도 하지 않는다. 대신 프로그램 이름 배지를 쓴다 — 흰 바탕(`badge`) + 프로그램 색 테두리·글자(`ProgramNameTag` in `src/components/ProgramName.tsx`, 가게 이름 옆은 `ProgramBadges`, 흐린 색은 글자만 `src/lib/color.ts` `readableOn` 으로 진하게). 쓰는 곳: 가게 이름 옆(목록·상세·시트), 지도 가게 카드 머리줄, 프로그램 탭 카드·회차 화면 머리(작게). 목록 카드 오른쪽 큰 블록은 12-11 뺐다. 카테고리 알약은 이름 + 가게 수만(메인색).
- 프로그램 색은 앱에서 정한다(`src/lib/programColors.ts` — 17개가 서로 다른 색, 테스트가 ΔE 18 이상·흰 바탕 대비 3 이상을 검사). 서버 `programs.color` 는 비슷한 색끼리 몰려 있어 가게를 불러올 때(`store/places`) 덮어쓴다. 새 프로그램을 늘리면 여기에 색을 더한다(없으면 서버 색).
- 프로그램 아이콘(`src/lib/programIcons.ts`, 선 SVG path)은 좁은 곳에만 — 지도 핀과 소개 화면 핀. 없는 프로그램은 첫 글자로 보인다 — 프로그램을 늘리면 여기에 추가.
- 아이콘·스플래시: 승인한 3번 시안은 `assets/design/logo-reference/approved-concept.png`, 배경 분리 원본은 같은 폴더의 `icon.png`·`mark.png`. `node scripts/make-icons.mjs`(sharp)로 앱 PNG를 만든다. 캐릭터를 다시 그리거나 단순화하지 않는다. 앱 아이콘·스플래시는 시안의 흰색 심볼을 그대로 쓰고 배경은 앱 메인색 귤색(#FF7A1F, 승인 시안의 주황과 같다. 12-10 잠깐 잉크색으로 바꿨다가 12-11 테마를 '간장 브라운 + 귤색'으로 정하며 되돌림). 바꾸면 `npx expo prebuild --clean` 후 빌드해야 보인다. 소개 화면 배경 `assets/intro-map.png`는 기존 지도 선화.
- 이미지 생성(앱 아이콘 등)은 ChatGPT 에 넘긴다(MHz-FE 방식).

## 작업 규칙

- 가게(Place)가 중심 단위. 한 가게가 여러 프로그램에 나오면 프로그램 뱃지(`ProgramBadges`)로 보여 준다. 그룹핑은 서버가 한다.
- 지도는 카카오맵 JavaScript SDK 를 WebView 로 띄운다(`src/components/KakaoMap.tsx`, `src/lib/kakaoMap.ts`). SDK 는 카카오 [플랫폼 > Web] 에 등록한 도메인에서만 동작해서 WebView baseUrl 을 `https://matcast.api.adpilot.co.kr` 로 둔다.
- 파일명에 `.native` `.ios` `.android` `.web` 을 붙이지 않는다(Metro 플랫폼 파일로 오인).
- RN 0.88 에는 `StyleSheet.absoluteFillObject` 가 없다. `StyleSheet.absoluteFill` 만 쓴다.
- Android 우선. iOS 는 아직 확인하지 않는다.
- `npx expo install` 이 api.expo.dev 에 닿지 않으면 `expo/bundledNativeModules.json` 의 버전으로 직접 설치한다.

## 웹 버전 (어드민 휴대폰 미리보기)

같은 코드를 Expo 웹으로 빌드해 `https://matcast.adpilot.co.kr/` (도메인 루트)에서 서비스한다. API 는 `https://matcast.api.adpilot.co.kr` 를 그대로 부른다(서버가 공개 API 에 CORS `*` 허용). 어드민 오른쪽 휴대폰 틀이 `?preview=1` 로 띄운다(BE `.env` `WEB_APP_URL`).

- 빌드·서비스: `Dockerfile` + `docker-compose.yml`(서버 `/srv/matcast/Matcast-FE`, 이 폴더 `.env` 의 `EXPO_PUBLIC_KAKAO_JS_KEY` 필요) → 컨테이너 `127.0.0.1:4111`. 서버 nginx: `deploy/nginx-matcast-web.conf`.
  ```bash
  cd /srv/matcast/Matcast-FE && git pull && docker-compose up -d --build
  ```
- 번들 안의 경로·API 주소는 빌드 때 정해진다. 경로 아래(예: `/web`)에서 서비스하면 `WEB_BASE_URL=/web docker-compose up -d --build`. 주소와 빌드 경로가 다르면 HTML 은 200 인데 화면이 하얗다(스크립트 요청이 index.html 로 돌아옴).
- 카카오 지도: 카카오 디벨로퍼스 [플랫폼 > Web] 에 `https://matcast.adpilot.co.kr` 가 등록돼 있어야 뜬다(JS 키는 앱과 같음).
- 지도: 웹에서는 `src/components/KakaoMapFrame.tsx`(같은 지도 HTML 을 srcdoc iframe 으로). `KakaoMap` 이 `Platform.OS` 로 고른다.
- `?preview=1`(`src/lib/preview.ts`): 소개 화면·위치 권한을 건너뛴다.
- 로컬: `npm run web` → http://localhost:19100(쓰이고 있으면 다음 빈 포트, `WEB_PORT` 로 지정) (`scripts/web-local.mjs`). 운영 API 를 로컬 프록시(GET 만)로 받아 실데이터로 본다(`EXPO_PUBLIC_WEB_API_URL`). 앱 개발 서버(8081)와 Metro 캐시를 따로 쓴다. 지도는 `http://localhost:19100` 도 등록해야 뜬다.

## 테스트 APK

`npm run apk -- x.y.z`(`scripts/build-apk.mjs`, MHz-FE 와 같은 방식):

1. `scripts/set-version.mjs`(`npm run version:set -- x.y.z` 로 따로도 가능)가 `app.config.ts` version·`package.json` version 을 맞추고 `android.versionCode` 를 1 올린다(같은 versionCode 로는 업데이트 설치가 안 된다). 바뀐 두 파일은 커밋한다.
2. `expo prebuild --platform android --clean` → `./gradlew assembleRelease`
3. aapt2 로 versionName, JS 번들에 `.env` 의 서버 주소·카카오 JS 키가 들어갔는지(로컬 주소는 없는지) 확인. 셸의 `EXPO_PUBLIC_*` 는 무시하고 `.env` 값으로 빌드
4. `dist/matcast-x.y.z-release.apk` → 어드민(`https://matcast.api.adpilot.co.kr/admin`) 'APK 배포' 탭에 올리고 버전 칸에 같은 번호를 넣으면 `https://matcast.api.adpilot.co.kr/download` 에서 받는다.

서명은 디버그 키(테스트 배포용, 스토어용 아님).

## 빌드 (EAS)

EAS 클라우드 빌드는 `.env` 를 올리지 않는다. 처음 한 번 EAS 환경변수로 넣는다(없으면 `app.config.ts` 가 빌드를 멈춘다):

```bash
eas env:create --environment preview --name EXPO_PUBLIC_API_URL --value https://matcast.api.adpilot.co.kr --visibility plaintext
eas env:create --environment preview --name EXPO_PUBLIC_KAKAO_JS_KEY --value <카카오 JS 키> --visibility plaintext
# production 도 같은 방식
```
