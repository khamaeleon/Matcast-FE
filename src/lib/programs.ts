import type { Place } from '../api/places';

export type ProgramInfo = { color: string; shortName: string; count: number };

/** 가게 뱃지에서 프로그램별 색·짧은 이름·가게 수(지도 검색 카드의 프로그램 타일용) */
export function programInfo(places: Place[]): Map<string, ProgramInfo> {
  const m = new Map<string, ProgramInfo>();
  for (const p of places) {
    for (const b of p.programs) {
      const cur = m.get(b.id);
      if (cur) cur.count += 1;
      else m.set(b.id, { color: b.color, shortName: b.shortName, count: 1 });
    }
  }
  return m;
}
