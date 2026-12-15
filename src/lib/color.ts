/** 색 계산(순수 함수) — 프로그램 색을 흰 배지 위 글자로 쓸 때 */

const rgb = (hex: string): [number, number, number] | null => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const lum = ([r, g, b]: [number, number, number]) => {
  const f = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

/** 두 색의 명도 대비(1~21) */
export function contrast(a: string, b: string): number {
  const x = rgb(a);
  const y = rgb(b);
  if (!x || !y) return 1;
  const [hi, lo] = [lum(x), lum(y)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
}

/** 바탕(기본 흰색) 위 작은 글자로 읽히게: 대비가 min 보다 낮으면 검정을 조금씩 섞어 진하게 */
export function readableOn(color: string, bg = '#FFFFFF', min = 4): string {
  const c = rgb(color);
  if (!c) return color;
  for (let k = 0; k <= 0.6; k += 0.05) {
    const mixed = c.map((v) => Math.round(v * (1 - k))) as [number, number, number];
    const hex = `#${mixed.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    if (contrast(hex, bg) >= min) return hex;
  }
  return color;
}
