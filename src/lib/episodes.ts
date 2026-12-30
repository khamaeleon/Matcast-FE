import type { Place } from '../api/places';

export type EpisodeSummary = {
  programId: string;
  episodeNo: number;
  region: string;
  episodeTitle: string;
  videoId: string | null;
  placeIds: number[];
  winner: string | null;
};

export type ProgramSummary = { id: string; name: string; shortName: string; color: string; placeCount: number; episodeCount: number };

/** 가게 목록에서 한 프로그램의 회차를 모은다(최신순). 1등(rank 1) 가게 이름을 함께. */
export function episodesOf(places: Place[], programId: string): EpisodeSummary[] {
  const byNo = new Map<number, EpisodeSummary>();
  for (const p of places) {
    for (const a of p.appearances) {
      if (a.programId !== programId) continue;
      const e = byNo.get(a.episodeNo) ?? {
        programId, episodeNo: a.episodeNo, region: a.region, episodeTitle: a.episodeTitle, videoId: a.videoId, placeIds: [], winner: null,
      };
      e.placeIds.push(p.id);
      if (a.rank === 1) e.winner = p.name;
      byNo.set(a.episodeNo, e);
    }
  }
  return [...byNo.values()].sort((a, b) => b.episodeNo - a.episodeNo);
}

/** 프로그램 카드: 서버 순서대로, 색은 가게 뱃지에서, 가게 수·회차 수 */
export function programSummaries(programs: { id: string; name: string }[], places: Place[]): ProgramSummary[] {
  return programs.map((pr) => {
    const mine = places.filter((p) => p.programs.some((b) => b.id === pr.id));
    const badge = mine[0]?.programs.find((b) => b.id === pr.id);
    const color = badge?.color ?? '#999999';
    const eps = new Set(mine.flatMap((p) => p.appearances.filter((a) => a.programId === pr.id).map((a) => a.episodeNo)));
    eps.delete(0); // 회차를 모르는 묶음은 회차로 세지 않는다
    return { id: pr.id, name: pr.name, shortName: badge?.shortName ?? pr.name, color, placeCount: mine.length, episodeCount: eps.size };
  });
}

/** 회차 줄에 보일 글: '105화' + 지역(없으면 영상 제목). 0회는 회차를 모르는 가게 묶음 */
export function episodeTitle(e: Pick<EpisodeSummary, 'episodeNo' | 'region' | 'episodeTitle'>): { no: string | null; title: string } {
  if (e.episodeNo <= 0) return { no: null, title: e.region && e.region !== '회차 미확인' ? e.region : '회차를 모르는 가게' };
  return { no: `${e.episodeNo}화`, title: e.region || e.episodeTitle || `${e.episodeNo}화` };
}

export type EpisodeRow =
  | { kind: 'episode'; key: string; episode: EpisodeSummary; open: boolean }
  | { kind: 'place'; key: string; placeId: number; last: boolean };

/** 회차 목록을 한 줄씩으로 — 펼친 회차(openNo) 바로 아래에 그 회차 가게들이 이어진다 */
export const episodeRows = (episodes: EpisodeSummary[], openNo: number | null): EpisodeRow[] =>
  episodes.flatMap((e): EpisodeRow[] => {
    const open = e.episodeNo === openNo;
    const head: EpisodeRow = { kind: 'episode', key: `e${e.episodeNo}`, episode: e, open };
    return open ? [head, ...e.placeIds.map((id, i): EpisodeRow => ({ kind: 'place', key: `p${id}`, placeId: id, last: i === e.placeIds.length - 1 }))] : [head];
  });
