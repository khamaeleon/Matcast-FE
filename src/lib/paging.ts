/** 목록은 한 번에 20개씩 보여 주고, 끝까지 스크롤하면 다음 20개를 붙인다(데이터는 이미 다 받아 둔 상태). */
export const PAGE_SIZE = 20;

/** 1 페이지부터 page 페이지까지의 항목 */
export const pageOf = <T,>(rows: T[], page: number): T[] => rows.slice(0, page * PAGE_SIZE);

export const hasMore = (rows: unknown[], page: number): boolean => rows.length > page * PAGE_SIZE;
