# 맛캐스트 웹 버전: Expo 웹 빌드(정적 파일) → nginx. MHz-FE 와 같은 방식.
# 서비스 주소는 https://matcast.api.adpilot.co.kr/web/ — 서버 nginx 가 /web/ 을 이 컨테이너로 넘긴다(Matcast-BE deploy/nginx-matcast.conf).
#   docker-compose up -d --build   (docker-compose.yml)

# 1) 빌드
FROM node:22-bookworm-slim AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .
# 카카오 지도 JS 키는 빌드할 때 번들에 들어간다(docker-compose.yml 이 이 폴더 .env 에서 넘긴다).
# API 는 같은 서버(/places …)를 쓰고, 화면 주소는 /web 아래.
ARG EXPO_PUBLIC_KAKAO_JS_KEY
ENV EXPO_PUBLIC_KAKAO_JS_KEY=${EXPO_PUBLIC_KAKAO_JS_KEY} \
    EXPO_PUBLIC_API_URL=https://matcast.api.adpilot.co.kr \
    EXPO_PUBLIC_WEB_SAME_ORIGIN=1 \
    EXPO_WEB_BASE_URL=/web
RUN test -n "$EXPO_PUBLIC_KAKAO_JS_KEY" || (echo 'EXPO_PUBLIC_KAKAO_JS_KEY 가 없어요(.env)' && exit 1)
RUN CI=1 npx expo export -p web --output-dir /app/web-dist

# 2) 서비스
FROM nginx:1.27-alpine
COPY deploy/nginx-web.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/web-dist /usr/share/nginx/html
EXPOSE 80
