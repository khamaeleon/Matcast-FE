import type { Place } from '../api/places';
import { distanceMeters, type LatLng } from './geo';

export type PlaceFilter = { query?: string; programId?: string | null };
export type PlaceSort = 'distance' | 'recent';

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, '');

/** 검색어(가게명·지역·메뉴·주소), 프로그램 */
export function filterPlaces(places: Place[], f: PlaceFilter): Place[] {
  const q = f.query ? norm(f.query) : '';
  return places.filter((p) => {
    if (f.programId && !p.programs.some((b) => b.id === f.programId)) return false;
    if (!q) return true;
    const hay = [p.name, p.address ?? '', ...p.appearances.flatMap((a) => [a.region, a.menu ?? ''])].map(norm).join('|');
    return hay.includes(q);
  });
}

const latest = (p: Place) => Math.max(0, ...p.appearances.map((a) => a.episodeNo));

/** 가까운 순(위치를 모르면 원래 순서) / 최신 회차 순 */
export function sortPlaces(places: Place[], sort: PlaceSort, me: LatLng | null): Place[] {
  if (sort === 'recent') return [...places].sort((a, b) => latest(b) - latest(a));
  if (!me) return places;
  return [...places].sort((a, b) => distanceMeters(me, a) - distanceMeters(me, b));
}

/**
 * 결과가 없을 때 '이 조건을 빼면 몇 곳'을 미리 세어 고를 수 있게 한다.
 * 동작 기준: Lucian UX/UI Prompt #092 '필터를 풀어 주는 빈 검색 결과'(MIT, https://lucianlabs.dev/uxui-prompt/#092)
 * - 채널을 빼면 / 검색어를 지우면 / 검색어를 단어 하나로 / 검색어 끝을 줄이면(‘떡볶이집’ → ‘떡볶이’)
 * - 결과가 있는 것만, 검색 의도를 많이 살리는 순(검색어 다듬기 → 채널 빼기 → 검색어 지우기)으로 최대 max 개. 하나도 없으면 '모두 풀기'.
 */
export type Relax = { label: string; filter: PlaceFilter; count: number };

/** 받침을 보고 '로/으로' (ㄹ 받침·받침 없음은 '로') */
export function ro(word: string): string {
  const c = word.charCodeAt(word.length - 1) - 0xac00;
  if (c < 0 || c > 11171) return '(으)로';
  const t = c % 28;
  return t === 0 || t === 8 ? '로' : '으로';
}

export function relaxSuggestions(places: Place[], f: PlaceFilter, programName?: string, max = 3): Relax[] {
  const q = (f.query ?? '').trim();
  const out: Relax[] = [];
  const add = (label: string, filter: PlaceFilter) => {
    if (out.some((r) => r.label === label)) return;
    const count = filterPlaces(places, filter).length;
    if (count > 0) out.push({ label, filter, count });
  };
  if (q) {
    const words = q.split(/\s+/).filter((w) => w.length >= 2);
    if (words.length > 1) words.forEach((w) => add(`‘${w}’만 검색`, { query: w, programId: f.programId }));
    for (let n = q.length - 1; n >= 2; n -= 1) {
      const shorter = q.slice(0, n).trim();
      if (shorter.length < 2 || words.includes(shorter)) break;
      if (filterPlaces(places, { query: shorter, programId: f.programId }).length) {
        add(`‘${shorter}’${ro(shorter)} 검색`, { query: shorter, programId: f.programId });
        break;
      }
    }
    if (f.programId) add(`‘${programName ?? '채널'}’ 말고 전체 채널`, { query: q, programId: null });
    add(f.programId ? `검색어 지우고 ‘${programName ?? '채널'}’ 전체` : '검색어 지우기', { query: '', programId: f.programId });
  }
  if (!q && f.programId) add(`‘${programName ?? '채널'}’ 말고 전체 채널`, { query: q, programId: null });
  if (!out.length && (q || f.programId)) return [{ label: '조건 모두 풀기', filter: { query: '', programId: null }, count: places.length }];
  return out.slice(0, max);
}
