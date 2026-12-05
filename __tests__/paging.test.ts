import { PAGE_SIZE, pageOf, hasMore } from '../src/lib/paging';

const rows = Array.from({ length: 45 }, (_, i) => i);

describe('목록 페이징 (한 번에 20개씩 더)', () => {
  it('한 페이지는 20개', () => expect(PAGE_SIZE).toBe(20));
  it('n 페이지까지의 가게', () => {
    expect(pageOf(rows, 1)).toEqual(rows.slice(0, 20));
    expect(pageOf(rows, 2).length).toBe(40);
    expect(pageOf(rows, 3).length).toBe(45);
  });
  it('더 있는지', () => {
    expect(hasMore(rows, 2)).toBe(true);
    expect(hasMore(rows, 3)).toBe(false);
    expect(hasMore([], 1)).toBe(false);
  });
});
