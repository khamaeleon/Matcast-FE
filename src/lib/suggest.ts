/**
 * 검색 자동완성 후보 — 가게 이름 / 지역 / 메뉴.
 * 동작 기준: Lucian UX/UI Prompt #429 '검색 자동완성'(MIT, https://lucianlabs.dev/uxui-prompt/#429)
 * - 검색어로 시작하는 것부터, 그다음 포함하는 것. 종류마다 몇 개씩 섞어 max 개까지.
 * - 가게는 고르면 그 가게로 가고, 지역·메뉴는 고르면 그 말로 검색한다.
 */
import type { Place } from '../api/places';
import { categoryLabel } from './links';

export type SuggestKind = 'place' | 'region' | 'menu';
export type Suggestion = { kind: SuggestKind; label: string; meta: string; placeId?: number };

type Entry = { label: string; norm: string; meta: string; count: number; placeId?: number };
export type SuggestIndex = { places: Entry[]; regions: Entry[]; menus: Entry[] };

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, '');

/** 메뉴 글에서 고를 만한 낱말: '단종 수라상(어수리나물솥밥)' → '단종 수라상', '어수리나물솥밥' */
export const menuWords = (menu: string): string[] =>
  menu.split(/[(),·/&+]|\s{2,}/).map((w) => w.trim()).filter((w) => w.length >= 2 && w.length <= 14);

/** 가게가 바뀔 때 한 번만 만든다(가게 4천 곳 × 글자마다 다시 훑지 않게) */
export function buildSuggestIndex(places: Place[]): SuggestIndex {
  const regions = new Map<string, Set<number>>();
  const menus = new Map<string, Set<number>>();
  const add = (m: Map<string, Set<number>>, key: string, id: number) => {
    if (!m.has(key)) m.set(key, new Set());
    m.get(key)!.add(id);
  };
  const placeEntries: Entry[] = places.map((p) => {
    for (const a of p.appearances) {
      if (a.region) add(regions, a.region.trim(), p.id);
      if (a.menu) menuWords(a.menu).forEach((w) => add(menus, w, p.id));
    }
    const region = p.appearances.find((a) => a.region)?.region;
    const meta = [categoryLabel(p.category), region].filter(Boolean).join(' · ');
    return { label: p.name, norm: norm(p.name), meta, count: 1, placeId: p.id };
  });
  const toEntries = (m: Map<string, Set<number>>) =>
    [...m].map(([label, ids]) => ({ label, norm: norm(label), meta: `${ids.size.toLocaleString()}곳`, count: ids.size }));
  return { places: placeEntries, regions: toEntries(regions), menus: toEntries(menus) };
}

/** 검색어로 시작하면 0, 포함하면 1, 아니면 -1 */
const rank = (e: Entry, q: string) => (e.norm.startsWith(q) ? 0 : e.norm.includes(q) ? 1 : -1);

function pick(entries: Entry[], q: string, n: number, byCount: boolean): Entry[] {
  const hits: { e: Entry; r: number }[] = [];
  for (const e of entries) {
    const r = rank(e, q);
    if (r >= 0) hits.push({ e, r });
  }
  hits.sort((a, b) => a.r - b.r || (byCount ? b.e.count - a.e.count : a.e.label.length - b.e.label.length));
  return hits.slice(0, n).map((h) => h.e);
}

/** 가게 3 · 지역 1 · 메뉴 1 을 기본으로, 모자라면 다른 종류로 채워 max 개 */
export function suggest(index: SuggestIndex, query: string, max = 5): Suggestion[] {
  const q = norm(query);
  if (!q) return [];
  const places = pick(index.places, q, max, false);
  const regions = pick(index.regions, q, max, true);
  const menus = pick(index.menus, q, max, true);
  const quota = { place: 3, region: 1, menu: 1 };
  const out: Suggestion[] = [];
  const take = (kind: SuggestKind, list: Entry[], n: number) => {
    for (const e of list.splice(0, n)) {
      if (out.length >= max) return;
      out.push({ kind, label: e.label, meta: e.meta, placeId: e.placeId });
    }
  };
  take('place', places, quota.place);
  take('region', regions, quota.region);
  take('menu', menus, quota.menu);
  // 남은 자리는 남은 후보로(가게 → 지역 → 메뉴)
  take('place', places, max);
  take('region', regions, max);
  take('menu', menus, max);
  return out;
}

/** 굵게 보일 부분: 대소문자만 무시하고 처음 일치하는 곳. 띄어쓰기가 달라 못 찾으면 null */
export function matchRange(label: string, query: string): [number, number] | null {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  const i = label.toLowerCase().indexOf(q);
  return i < 0 ? null : [i, i + q.length];
}
