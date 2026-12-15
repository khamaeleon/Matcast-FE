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
    return { id: pr.id, name: pr.name, shortName: badge?.shortName ?? pr.name, color, placeCount: mine.length, episodeCount: eps.size };
  });
}
