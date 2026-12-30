#!/usr/bin/env node
// 로고 원본(src/art/logo.ts)으로 앱 아이콘·스플래시·파비콘 PNG 를 만든다. Node 23.6 이상(.ts 를 바로 읽는다).
// 바꾼 뒤에는 npx expo prebuild --clean 후 빌드해야 앱에 보인다.
import sharp from 'sharp';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { LOGO, LOGO_BG, LOGO_MONO, LOGO_PARTS, logoSvg } from '../src/art/logo.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
/** size 정사각 안에 로고 칸(200×200)을 box 크기로 가운데에. bg 가 없으면 투명 */
async function draw(svg, size, box, bg) {
  const input = await sharp(Buffer.from(svg), { density: (72 * box) / 200 }).resize(box, box).png().toBuffer();
  const img = sharp({ create: { width: size, height: size, channels: 4, background: bg ?? '#00000000' } }).composite([{ input, gravity: 'centre' }]);
  const png = await img.png().toBuffer();
  return bg ? sharp(png).removeAlpha().png().toBuffer() : png;
}
const outputs = {
  icon: await draw(LOGO, 1024, 840, LOGO_BG),
  // 적응형 아이콘은 가운데 지름 626px 안만 늘 보인다
  'adaptive-icon': await draw(LOGO, 1024, 620),
  'monochrome-icon': await draw(LOGO_MONO, 1024, 620),
  // 시스템 스플래시는 꺼진 텔레비전 — 움직이는 스플래시(components/AnimatedSplash)가 같은 자리에서 이어받는다
  'splash-icon': await draw(logoSvg(LOGO_PARTS.body), 1024, 1024),
  favicon: await draw(LOGO, 196, 172, LOGO_BG),
};
for (const [name, png] of Object.entries(outputs)) await writeFile(`${root}/assets/${name}.png`, png);
await writeFile(`${root}/assets/design/logo.svg`, `${LOGO}\n`);
console.log(`로고 이미지 ${Object.keys(outputs).length}개를 만들었어요`);
