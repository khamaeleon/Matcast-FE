import { coverColor, PROGRAM_COLORS, programColor, withProgramColors } from '../src/lib/programColors';
import { contrast } from '../src/lib/color';

/** CIE Lab 거리(ΔE76) — 사람 눈에 다른 색인지 */
function lab(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const lin = (c: number) => { const s = c / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  const [r, g, b] = [lin((n >> 16) & 255), lin((n >> 8) & 255), lin(n & 255)];
  const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
  const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  const z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}

it('17개 프로그램 색이 모두 서로 다르다(가장 비슷한 두 색도 ΔE 18 이상)', () => {
  const entries = Object.entries(PROGRAM_COLORS);
  expect(new Set(entries.map(([, c]) => c)).size).toBe(entries.length);
  for (let i = 0; i < entries.length; i += 1) {
    for (let j = i + 1; j < entries.length; j += 1) {
      const [a, b] = [lab(entries[i][1]), lab(entries[j][1])];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      if (d < 18) throw new Error(`${entries[i][0]} 와 ${entries[j][0]} 색이 너무 비슷해요(ΔE ${d.toFixed(1)})`);
    }
  }
});

it('흰 배지 위 테두리로 보일 만큼 진하다(대비 3 이상)', () => {
  for (const [id, c] of Object.entries(PROGRAM_COLORS)) {
    if (contrast(c, '#FFFFFF') < 3) throw new Error(`${id} ${c} 이 흰 바탕에서 흐려요`);
  }
});

it('목록의 배지 색을 앱 색으로, 모르는 프로그램은 서버 색 그대로', () => {
  expect(programColor('ttoganjip', '#000000')).toBe('#EA580C');
  expect(programColor('new_show', '#123456')).toBe('#123456');
  const [p] = withProgramColors([{
    id: 1, name: 'x', address: null, lat: 0, lng: 0, phone: null, kakaoPlaceId: null, appearances: [],
    programs: [{ id: 'baekban', shortName: '백반', color: '#16A34A' }, { id: 'new_show', shortName: '새', color: '#123456' }],
  }]);
  expect(p.programs.map((b) => b.color)).toEqual(['#15803D', '#123456']);
});

it('프로그램 표지 색 위에서 작은 흰 글자가 읽힌다(대비 4.5 이상)', () => {
  for (const c of [...Object.values(PROGRAM_COLORS), '#FFCC00', '#999999']) expect(contrast(coverColor(c), '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
});
