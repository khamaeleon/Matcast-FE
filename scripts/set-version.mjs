#!/usr/bin/env node
/**
 * 앱 버전을 한 번에 맞춘다(MHz-FE scripts/set-version.mjs 와 같은 역할).
 * app.config.ts 의 version(APK versionName, Constants.expoConfig.version)·package.json version 을 같게 하고,
 * Android versionCode 는 1 올린다(같은 versionCode 로는 기존 앱 위에 업데이트 설치가 안 된다).
 *
 *   npm run version:set -- 1.0.12
 *
 * android/ 는 빌드 때마다 `expo prebuild --clean` 으로 app.config.ts 에서 새로 만들어서 build.gradle 은 고치지 않는다.
 * 다만 예전에 만든 android/ 의 versionCode 가 더 크면 그보다 1 크게 한다.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const version = process.argv[2]?.trim();
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  console.error('사용법: npm run version:set -- 1.0.12  (숫자.숫자.숫자)');
  process.exit(1);
}

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const configPath = path('app.config.ts');
const pkgPath = path('package.json');
const gradlePath = path('android/app/build.gradle');

let config = readFileSync(configPath, 'utf8');
const versionRe = /^(\s*version:\s*)'[^']*'/m;
const codeRe = /^(\s*versionCode:\s*)(\d+)/m;
const packageRe = /^(\s*)package:\s*'[^']*',\n/m;
const before = config.match(versionRe)?.[0].match(/'([^']*)'/)?.[1];
if (!before) throw new Error('app.config.ts 에서 version 을 찾지 못했어요');
if (!packageRe.test(config)) throw new Error('app.config.ts 에서 android.package 를 찾지 못했어요');

const configCode = Number(config.match(codeRe)?.[2] ?? 0);
const gradleCode = existsSync(gradlePath)
  ? Number(readFileSync(gradlePath, 'utf8').match(/versionCode\s+(\d+)/)?.[1] ?? 0)
  : 0;
const versionCode = Math.max(configCode, gradleCode) + 1;

config = config.replace(versionRe, `$1'${version}'`);
config = codeRe.test(config)
  ? config.replace(codeRe, `$1${versionCode}`)
  : config.replace(packageRe, (m, indent) => `${m}${indent}versionCode: ${versionCode},\n`);
writeFileSync(configPath, config);

const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
pkg.version = version;
writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);

console.log(`버전 ${before} → ${version} (Android versionCode ${versionCode})`);
