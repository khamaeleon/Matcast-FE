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
- 하단 탭 바(`src/components/FloatingTabBar.tsx`)는 화면 아래에 붙고 위 모서리만 둥글다. 화면 위에 떠 있으므로 **각 탭 화면은 아래에 `TAB_BAR_HEIGHT` 여백**을 둔다. 지도 탭에서 상세 시트가 열리면 탭 바가 내려가 숨는다(화면이 `tabBarStyle: { display: 'none' }` 를 주면 `FloatingTabBarHost` 가 숨김). 지도 탭은 카드·시트를 탭 바 위 영역(`areaH`)에서 계산한다.
- `app/place/[id].tsx` 가게 상세. 내용은 `src/components/PlaceDetail.tsx` 로, 지도 탭의 끌어올리는 시트(`DragSheet`)도 같은 내용을 쓴다
- `app/intro.tsx` 첫 실행 소개 화면(한 번만, `src/store/intro`). '로그인하기'·'로그인 없이 시작하기' 두 버튼, 서버에 로그인이 꺼져 있거나 이미 로그인했으면 '시작하기' 하나. 위치 권한은 버튼을 누른 뒤에 묻는다
- 상태: `src/store/places`(서버 데이터+캐시 — 안드로이드는 한 줄 2MB 까지만 읽어 `src/lib/placesCache.ts` 가 나눠 저장) · `location`(내 위치·권한) · `saved`(저장·가봤어요, 기기에만) · `theme`(화이트·다크) · `intro`(소개 화면 봤는지)
- 후기: 상세의 `src/components/Reviews.tsx`(로그인 전에는 흐린 글 2개 위에 로그인하기 버튼만 — 설명 글을 두지 않는다, 뒤에는 목록), 쓰기 `app/review.tsx`(사진 5장까지 — `src/api/reviewPhotos.ts` 가 1200px·400px JPEG 로 다시 만들어 촬영 위치가 남지 않는다. 시스템 사진 고르기라 사진·카메라 권한을 넣지 않는다), 사진 보기 `ReviewPhotos`(토큰을 함께 보내야 받는다), 닉네임 `app/nickname.tsx`(글 쓰는 화면은 시트·탭 안에 넣지 않고 `FormScreen` 으로 따로 — 키보드에 가려진다), MY 탭 오른쪽 위 `AccountBadge`(로그인하기, 로그인하면 계정명·포인트 한 줄, 누르면 `AttendancePopup` 출석체크). 닉네임·가린 사람·탈퇴는 '설정' 칸의 줄(`AccountRows`), 로그아웃은 화면 맨 아래(`LogoutButton`). 가운데 팝업은 `Popup` 하나로 만든다. 로그인 상태는 `src/store/session.ts`(토큰은 `expo-secure-store`), 웹은 로그인 없음. `app/auth.tsx` 는 카카오·구글에서 돌아오는 주소(`matcast://auth`). **로그인은 어디서나 `LoginButton`('로그인하기') 하나로 시작하고 카카오·구글은 `LoginPopup` 에서만 고른다** — 화면에 회사별 버튼을 따로 두지 않는다. 고를 수 있는 것은 `GET /config` 의 `logins`(서버에 설정한 것만). 팝업에서 '만 14세 이상이에요'를 체크해야 로그인된다. 개인정보처리방침(서버 `/privacy`)은 팝업과 MY 설정에서 연다. 포인트는 서버 `/me` 의 `points` 를 그대로 보여 주고(지금은 늘 0), 후기·출석 하나에 몇 포인트인지는 쓰지 않는다. '후기 쓰고 포인트 받기'·'사진도 함께 올리면 포인트를 더 드려요'는 서버가 준 `reward` 가 남아 있을 때만, 쓰기 화면에는 '포인트는 준비가 끝나면 드려요'를 함께 둔다
- **첫 화면 속도**(2026-12-31, 가게 4천 곳): 서버 응답은 글자 그대로 저장해 두고 새로 받은 것과 같으면 다시 풀거나 그리지 않는다. 지도 핀은 보이는 곳(둘레 반 칸 더)만 만들고 지도가 멈출 때마다 더한다(`kakaoMap.ts` `sync`). 검색 색인은 검색창을 처음 누를 때 만든다. 소개 화면은 안 보이는 지도를 하나 띄워 지도 엔진을 미리 켠다(없으면 '시작하기' 뒤 약 3초 빈다). 켤 때 4천 곳을 훑는 일을 더하지 않는다
- 흐린 글은 거의 투명한 글자 + `textShadow`. 글자색을 `transparent` 로 하면 안드로이드가 검은 글자로 그린다
- API 호출은 `src/api/`, 거리·필터·회차·링크 등 순수 로직은 `src/lib/`(테스트는 `__tests__/`)

## 디자인

지금 디자인은 '한 그릇'(2026-12-30, 설계 Matcast-BE `docs/superpowers/specs/2026-12-30-app-redesign-hangeureut-design.md`). 음식 사진/그림이 먼저 보이고, 테두리 대신 아래로 단단한 그림자가 진 카드를 쓴다.

- **색·글자·모서리·그림자는 `src/theme.ts` 한 곳에.** 화면 코드에 색 값을 직접 쓰지 않는다(음식 그림·아이콘 자체의 색만 `src/art/`). 테마는 화이트·다크, MY 탭에서 고른다(기본 화이트). 바탕 크림, 카드 흰색, 메인색(`brand`)은 귤색(#FF7A1F)이고 그 위 글자·아이콘(`onBrand`)은 진한 갈색. 카드 그림자는 `cardShadow(t)`, 지도 위에 뜨는 것은 `floating(t)`, 화면 좌우 여백은 `GUTTER`.
- **글꼴**: 제목·가게 이름은 Jua(`display`, `assets/fonts/`, SIL OFL), 나머지는 시스템 글꼴. 앱에는 `expo-font` 설정으로 심고 웹만 `app/_layout.tsx` 에서 불러온다. 글꼴 설정을 바꾸면 `expo prebuild --clean`.
- **음식 사진/그림**: 화면은 `FoodImage` 하나만 쓴다. 어드민에서 등록한 사진(`place.foodPhoto`)이 있으면 사진 + 출처, 없거나 못 불러오면 그림(`src/art/food.ts`). 어떤 그림인지는 `src/lib/foodKind.ts` 가 가게 이름·메뉴·업종으로 고른다 — 규칙을 바꾸면 `__tests__/food.test.ts` 에 사례를 더한다. 상세의 대표 자리(`PlaceHero`, 지도 시트는 제목 아래·상세 화면은 맨 위)는 등록한 사진 → 구글 가게 사진을 옆으로 넘겨 보고, 하나도 없을 때만 그림. 구글 사진은 여기에만 쓴다(목록·카드에 쓰면 가게마다 요청·비용) — 출처를 사진 안에 꼭 붙이고, 근처 장만 불러온다.
- **아이콘**: `Icon`(앱 아이콘)·`ProgramIcon`(프로그램 17개), 그림은 `src/art/icons.ts` 의 두 색 SVG. 다른 아이콘 묶음을 섞지 않는다. 새 프로그램은 `PROGRAM_ART` 에 그림, `src/lib/programColors.ts` 에 색을 더한다(없으면 첫 글자 + 서버 색으로 나온다).
- **프로그램 색은 프로그램 탭 표지에만.** 표지는 흰 글자가 읽히게 `coverColor` 로 진하게 하고 아이콘은 크림색 접시(`plate`) 위에 둔다. 가게 옆 방송 표시는 살구색 한 색(`BroadcastPill`, '또간집 105화 1등'), 지도 핀·버튼은 메인색.
- 방송사·채널 **로고는 쓰지 않는다**(상표·저작물). 모양·글자를 따라 그리지도 않는다.
- **지도 탭**: 위는 `ChannelBar`(검색 막대 + 채널 알약, 치는 동안은 검색 후보 `SuggestList`), 아래는 가까운 가게 카드 넘기기(`PlaceCarousel`, 20곳). 카드를 넘기는 것은 둘러보기만(지도·고른 핀 그대로), 카드를 누르면 지도 이동 + 상세. 핀을 누르면 그 카드로. 검색한 뒤 처음 누른 핀·카드는 가까이 확대(`zoomTo`), 그다음부터는 배율 그대로. 내 위치 버튼은 더 가까이(level 2). 카드를 누르거나 고른 핀을 다시 누르면 상세 시트(`DragSheet`, 닫힘·절반·전체)가 절반으로. 절반에서는 시트 어디를 끌어도 올라가고 내려간다(전체에서는 내용이 스크롤되고 머리를 끌어 내린다). 안드로이드 뒤로 가기는 한 단계 내림. 핀은 음식 그림, 모이면 숫자(`src/lib/kakaoMap.ts`). 지도를 못 불러오면 쉬운 문구 + '다시 시도'(지도를 새로 띄우고 가게도 다시 받는다), 원인은 콘솔에만.
- **빈 화면·로딩**: 검색·채널 결과가 없으면 `EmptyResults`(조건을 빼면 몇 곳인지 미리 센 버튼), 저장이 없거나 불러오지 못하면 `EmptyBowl`. 첫 로딩만 김 나는 그릇, 나머지는 `Skeleton` 의 카드 모양 자리.
- **움직임**: RN `Animated` 와 `src/lib/motion.ts` 의 훅만 쓴다(새 애니메이션 라이브러리 금지). `transform`·`opacity` 만, 한 번짜리는 0.6초 안에. 휴대폰의 '동작 줄이기'가 켜지면 바로 끝 상태로(`useReduceMotion`). 탭 전환은 즉시 — 늦어 보인다는 의견으로 탭 바 효과를 한 번 뺐다.
- **글자가 길거나 클 때**: 목록·카드의 가게 이름은 한 줄(맨 위 큰 카드·상세는 여러 줄), 폭 320px 과 큰 글자 설정에서 겹치지 않는지 본다.
- **로고 '젓가락 안테나'**(2026-12-30 사용자 선택): 안테나가 젓가락인 웃는 텔레비전, 노란 바탕(#FFC93C). 원본은 `src/art/logo.ts` 하나. 고치면 `node scripts/make-icons.mjs`(Node 23.6 이상)로 PNG 를 다시 만들고 `npx expo prebuild --clean` 후 빌드해야 보인다. 어드민 로고(Matcast-BE `admin/logo.png`)는 `assets/icon.png` 를 128px 로 줄인 것. 예전 로고는 `assets/design/logo-reference/`(기록용, 쓰지 않음).
- **스플래시**: 시스템 스플래시(꺼진 텔레비전) → `src/components/AnimatedSplash.tsx`(젓가락이 꽂히고 화면이 켜짐, 약 2.6초). 앱을 새로 켤 때마다 나오고, 홈으로 나갔다 돌아올 때는 안 나온다. 둘은 같은 자리·크기여야 튀지 않는다(`SPLASH_LOGO` = `app.config.ts` imageWidth, 테스트가 확인). '동작 줄이기'면 멈춘 로고 1초. 0.6초 규칙의 유일한 예외.
- **스플래시 소리**(`assets/sounds/splash.m4a`, 3초, `src/lib/sounds.ts`): 젓가락 톡톡 → 스위치 → 마림바 네 음 → 쩝. 움직임의 시각에 맞춰 섞은 파일이라(시각과 음은 Matcast-BE `docs/handoff.md`) `AnimatedSplash` 의 시각을 바꾸면 소리도 다시 만든다. 무음·진동 모드에서는 안 나고, 듣던 음악은 멈추지 않는다. MY '시작 소리'로 끈다(`src/store/sound.ts`). '동작 줄이기'·웹은 소리 없음.
- **소개 화면 소리**(`assets/sounds/simmer.m4a`, 4초 한 번): 첫 실행 때 스플래시가 걷히면 보글보글, '시작하기'로 떠나면 0.25초에 줄여 멈춘다(`playSimmer`). 무음 모드·음악·'시작 소리' 규칙은 스플래시와 같다. '동작 줄이기'에서는 난다(움직임에 맞춘 소리가 아님). `expo-audio` 는 이 두 소리에만 쓰고 마이크·백그라운드 재생 권한은 꺼 둔다.

## 광고 (AdMob 네이티브)

- 위치는 둘: **목록 탭**(5번째 가게 뒤, 그다음 10곳마다, 최대 10개 — `src/lib/ads.ts` `withAds`)과 **가게 상세**('가게 정보'와 '나온 방송' 사이). 지도 위·탭 바 근처·소개/로딩/빈 화면·길찾기 전면 광고는 넣지 않는다(잘못 누르기·정책).
- 화면은 `src/components/AdSlot.tsx` 만 쓴다. SDK 를 쓰는 파일은 `src/ads/AdMobViews.tsx`(화면)와 `src/store/ads.ts`(동의·초기화) 둘이고, 네이티브 모듈이 있는 안드로이드에서만 불러온다. 웹은 `metro.config.js` 가 빈 모듈로 바꾼다. iOS 는 꺼 둠.
- 켜기/끄기·테스트 광고 여부·광고 단위 ID 는 어드민 '광고 관리' → `GET /config`(앱을 켤 때 한 번, `src/store/ads.ts`). 못 받으면 광고 없음. 개발 빌드(`__DEV__`)는 늘 구글 테스트 광고. **실제 광고를 직접 누르지 않는다**(계정 정지).
- **앱 ID 는 빌드 때 정해진다**(`app.config.ts`, 애드몹 앱 'matcast' Android). 바꾸면 새 APK. 광고 단위 기본값은 BE `src/ads/settings.js`(목록 `matcast-list`, 상세 `matcast-detail`).
- 카드에는 '광고' 표시를 붙이고 오른쪽 위는 AdChoices 자리로 비운다. 음식 그림을 쓰지 않고 버튼 색은 길찾기와 다르게. 이미지 칸은 120×120 이상.
- 요청은 곧 보일 때만: 목록은 화면 아래 5줄 안, 지도 시트는 끝까지 올렸을 때. 목록 광고는 칸별로 1시간 다시 쓴다. 못 받으면 자리를 없앤다.
- 바꾸지 말 것: 목록 `FlatList` 의 `removeClippedSubviews={false}`(켜면 미리 받은 광고 이미지가 빈다), `app.config.ts` 의 `extraProguardRules`(빼면 릴리스 앱이 켜지자마자 꺼진다).

## 작업 규칙

- 가게(Place)가 중심 단위. 한 가게가 여러 프로그램에 나오면 방송 표시(`BroadcastPill`)와 상세의 '나온 방송'으로 보여 준다. 그룹핑은 서버가 한다.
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
