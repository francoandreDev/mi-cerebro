import { describe, expect, it } from 'vitest';

import { numberPages, visibleBookPages } from './book-pages';

const chapter = (id: string, words: number, measuredPages: number | null) => ({
  id,
  title: id,
  updatedAt: '',
  words,
  preview: { head: '', tail: '' },
  pageCountEstimated: measuredPages === null,
  image: { kind: 'auto' } as const,
  measuredPages,
});

describe('numberPages', () => {
  it('numbers chapters one after the other', () => {
    const out = numberPages([chapter('a', 400, 4), chapter('b', 200, 2), chapter('c', 200, 2)]);
    expect(out.map((c) => [c.pageStart, c.pageEnd])).toEqual([
      [1, 4],
      [5, 6],
      [7, 8],
    ]);
  });

  it('estimates unopened chapters with the pace of the measured ones, in whole spreads', () => {
    const out = numberPages([chapter('a', 400, 4), chapter('b', 401, null), chapter('c', 0, null)]);
    expect(out.map((c) => c.pageCount)).toEqual([4, 6, 2]);
  });
});

describe('visibleBookPages', () => {
  const chapters = numberPages([chapter('a', 400, 4), chapter('b', 200, 2), chapter('c', 900, 10)]);

  it('matches the total of the index and the cover', () => {
    const total = chapters.reduce((sum, c) => sum + c.pageCount, 0);
    const view = { spread: 0, perSpread: 2, livePages: 2 };
    expect(visibleBookPages(chapters, 'b', view)).toEqual({ first: 5, last: 6, total });
  });

  it('uses the live measure of the open chapter and counts one page per spread on phones', () => {
    const view = { spread: 3, perSpread: 1, livePages: 5 };
    expect(visibleBookPages(chapters, 'b', view)).toEqual({ first: 8, last: 8, total: 19 });
  });
});
