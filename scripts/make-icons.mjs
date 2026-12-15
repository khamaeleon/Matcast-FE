#!/usr/bin/env node
// 승인 시안에서 배경을 분리한 원본을 사용한다. 캐릭터를 다시 그리지 않는다.
// 배경색은 앱 테마의 메인색 귤색(theme.ts brand)으로 — 승인 시안의 주황과 같다. 흰 심볼은 원본 그대로, 위치·크기도 원본과 같다.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const asset = (name) => `${root}/assets/${name}`;
const brand = '#FF7A1F';
const iconSource = asset('design/logo-reference/icon.png');
const markSource = asset('design/logo-reference/mark.png');

// 시안의 흰색 심볼을 알파 채널로 분리해 적응형·테마 아이콘에도 같은 형태를 사용한다.
const { data, info } = await sharp(iconSource).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 4) {
  const white = Math.min(data[i], data[i + 1], data[i + 2]);
  data[i + 3] = Math.round(Math.max(0, Math.min(1, (white - 160) / 95)) * 255);
  data[i] = data[i + 1] = data[i + 2] = 255;
}
const symbolFull = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
const symbol = await sharp(symbolFull).trim().png().toBuffer();
// 정사각 아이콘: 메인색 바탕에 원본 위치 그대로의 흰 심볼
const inkIcon = await sharp({ create: { width: info.width, height: info.height, channels: 3, background: brand } })
  .composite([{ input: symbolFull }]).png().toBuffer();
async function foreground(size, width) {
  const logo = await sharp(symbol).resize({ width, height: width, fit: 'inside' }).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: '#00000000' } })
    .composite([{ input: logo, gravity: 'centre' }]).png().toBuffer();
}
const outputs = {
  icon: await sharp(inkIcon).resize(1024, 1024).removeAlpha().png().toBuffer(),
  'adaptive-icon': await foreground(1024, 600),
  'monochrome-icon': await foreground(1024, 600),
  'splash-icon': await foreground(1024, 640),
  favicon: await sharp(inkIcon).resize(196, 196).png().toBuffer(),
  mark: await sharp(markSource).trim().resize(512, 512, { fit: 'contain', background: '#00000000' }).png().toBuffer(),
};
for (const [name, png] of Object.entries(outputs)) {
  await writeFile(asset(`${name}.png`), png);
  const { width, height } = await sharp(png).metadata();
  // 기존 SVG 경로도 같은 이미지로 맞춰 예전 벡터 로고가 다시 쓰이지 않게 한다.
  await writeFile(asset(`design/${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><image width="${width}" height="${height}" href="data:image/png;base64,${png.toString('base64')}"/></svg>\n`);
}
console.log(`승인 시안의 흰색 심볼·${brand}(귤색) 배경으로 앱 이미지 갱신`);
