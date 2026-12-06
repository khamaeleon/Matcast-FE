#!/usr/bin/env bash
# 테스트용 릴리스 APK 를 만들어 dist/matcast-<버전>-release.apk 로 둔다 (MHz-FE dist/ 와 같은 방식).
#   npm run build:apk
# - Mac 에서 실행(Android SDK·JDK 필요). .env 의 EXPO_PUBLIC_* 값이 APK 에 들어간다.
# - 서명은 expo prebuild 기본(debug 키) — 사내 테스트 배포용. 스토어용은 EAS production 빌드.
# - 만든 APK 는 어드민(https://matcast.api.adpilot.co.kr/admin) 'APK 배포' 탭에서 올린다.
set -euo pipefail
cd "$(dirname "$0")/.."

[ -f .env ] || { echo ".env 가 없어요 (cp .env.example .env 후 값 채우기)"; exit 1; }
VERSION=$(node -p "require('./package.json').version")

# 아이콘·스플래시 같은 네이티브 설정이 바뀌었을 수 있어 매번 새로 만든다
npx expo prebuild --platform android --clean --no-install
(cd android && ./gradlew assembleRelease)

mkdir -p dist
OUT="dist/matcast-${VERSION}-release.apk"
cp android/app/build/outputs/apk/release/app-release.apk "$OUT"
echo "완료: $OUT ($(du -h "$OUT" | cut -f1))"
