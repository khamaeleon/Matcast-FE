#!/usr/bin/env node
/**
 * 버전을 넣어 Android 릴리스 APK 를 만들고 dist/ 에 저장한다 (어드민 'APK 배포' 탭에 올릴 파일). MHz-FE 와 같은 방식.
 *
 *   npm run apk -- 1.0.12
 *
 * 1) scripts/set-version.mjs 로 버전 맞춤 — app.config.ts·package.json version, versionCode 1 올림
 * 2) expo prebuild --platform android --clean — 아이콘·스플래시·버전이 바뀌었을 수 있어 android/ 를 매번 새로 만든다
 * 3) ./gradlew assembleRelease (prebuild --clean 이라 예전 JS 번들이 남지 않는다)
 * 4) 확인: APK 의 versionName 이 넣은 버전인지, JS 번들에 .env 의 서버 주소·카카오 JS 키가 들어갔는지
 * 5) dist/matcast-<버전>-release.apk 로 복사 (dist/ 는 git 제외)
 *
 * Mac 에서 실행(Android SDK·JDK 필요). .env 의 EXPO_PUBLIC_* 값이 APK 에 들어간다(셸에 같은 이름이 있으면 지우고 빌드한다).
 * 서명은 expo prebuild 기본(디버그 키) — 테스트 배포용, 스토어용은 EAS production 빌드.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const version = process.argv[2]?.trim();
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  console.error('사용법: npm run apk -- 1.0.12  (숫자.숫자.숫자)');
  process.exit(1);
}

const fail = (msg) => {
  console.error(`\n✖ ${msg}`);
  process.exit(1);
};
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { cwd: root, stdio: 'inherit', ...opts });

// .env 값 (빌드 결과 확인용). 셸에 같은 이름이 있으면 .env 가 아니라 셸 값이 들어가므로 지운다
const envFile = join(root, '.env');
if (!existsSync(envFile)) fail('.env 가 없어요 (cp .env.example .env 후 값 채우기)');
const dotenv = readFileSync(envFile, 'utf8');
const read = (name) => dotenv.match(new RegExp(`^${name}=(.*)$`, 'm'))?.[1]?.trim().replace(/^["']|["']$/g, '');
const apiUrl = read('EXPO_PUBLIC_API_URL');
const kakaoKey = read('EXPO_PUBLIC_KAKAO_JS_KEY');
if (!apiUrl) fail('.env 에 EXPO_PUBLIC_API_URL 이 없어요');
if (!kakaoKey) fail('.env 에 EXPO_PUBLIC_KAKAO_JS_KEY 가 없어요 (없으면 지도가 빈 APK 가 나온다)');

const env = { ...process.env };
for (const name of ['EXPO_PUBLIC_API_URL', 'EXPO_PUBLIC_KAKAO_JS_KEY']) {
  if (env[name] && env[name] !== read(name)) console.warn(`셸의 ${name} 은 무시하고 .env 값으로 빌드해요`);
  delete env[name];
}
// macOS 기본 설치 경로를 쓰되 사용자가 지정한 SDK 경로를 우선한다
const defaultSdk = join(homedir(), 'Library/Android/sdk');
if (!env.ANDROID_HOME && existsSync(defaultSdk)) env.ANDROID_HOME = defaultSdk;

console.log(`\n▶ 버전 ${version} · 서버 ${apiUrl}\n`);
run(process.execPath, ['scripts/set-version.mjs', version]);
run('npx', ['expo', 'prebuild', '--platform', 'android', '--clean', '--no-install'], { env });
run('./gradlew', ['assembleRelease'], { cwd: join(root, 'android'), env });

const apk = join(root, 'android/app/build/outputs/apk/release/app-release.apk');
if (!existsSync(apk)) fail(`APK 가 없어요: ${apk}`);

// 확인 1: APK 버전 (aapt2 가 있으면)
const buildTools = join(env.ANDROID_HOME ?? defaultSdk, 'build-tools');
const aapt2 = existsSync(buildTools)
  ? readdirSync(buildTools).sort().reverse().map((v) => join(buildTools, v, 'aapt2')).find(existsSync)
  : undefined;
if (aapt2) {
  const badging = execFileSync(aapt2, ['dump', 'badging', apk], { encoding: 'utf8' }).split('\n')[0];
  const versionName = badging.match(/versionName='([^']*)'/)?.[1];
  if (versionName !== version) fail(`APK 버전이 ${versionName} 이에요 (기대: ${version})`);
  console.log(`✔ APK ${badging.match(/versionCode='\d+'/)?.[0]} versionName='${versionName}'`);
} else {
  console.warn('aapt2 를 찾지 못해 APK 버전 확인은 건너뜀');
}

// 확인 2: JS 번들에 서버 주소·카카오 JS 키가 들어갔는지, 로컬 주소는 없는지
const bundle = execFileSync('unzip', ['-p', apk, 'assets/index.android.bundle'], { maxBuffer: 64 * 1024 * 1024 });
if (!bundle.includes(Buffer.from(apiUrl))) fail(`JS 번들에 서버 주소(${apiUrl})가 없어요`);
if (!bundle.includes(Buffer.from(kakaoKey))) fail('JS 번들에 카카오 JS 키가 없어요');
for (const local of ['10.0.2.2', 'localhost:4', '127.0.0.1:4']) {
  if (bundle.includes(Buffer.from(local))) fail(`JS 번들에 로컬 주소(${local})가 들어 있어요`);
}
console.log(`✔ 서버 주소 ${apiUrl} · 카카오 JS 키`);

// dist/ 에 저장
const distDir = join(root, 'dist');
mkdirSync(distDir, { recursive: true });
const out = join(distDir, `matcast-${version}-release.apk`);
copyFileSync(apk, out);
const sha = createHash('sha256').update(readFileSync(out)).digest('hex');
console.log(`\n✔ ${out}\n  ${(statSync(out).size / 1024 / 1024).toFixed(1)}MB · sha256 ${sha.slice(0, 16)}…`);
console.log(`  어드민 'APK 배포' 탭(https://matcast.api.adpilot.co.kr/admin)에 올릴 때 버전 칸에 ${version} 을 넣어 주세요.`);
