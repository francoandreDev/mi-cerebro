import type { ChapterSummary } from '../models/book.types';

const DEFAULT_WORDS_PER_PAGE = 150;
const MIN_WORDS_PER_PAGE = 60;
const MAX_WORDS_PER_PAGE = 400;

type Unnumbered = Omit<ChapterSummary, 'pageCount' | 'pageStart' | 'pageEnd'> & {
  readonly measuredPages: number | null;
};

// why: a page holds as many words as the person's window allows, so chapters
//      nobody opened yet are estimated from the ones the reader already measured.
const wordsPerPage = (chapters: readonly Unnumbered[]): number => {
  let words = 0;
  let pages = 0;
  for (const ch of chapters) {
    if (ch.measuredPages === null || ch.words === 0) continue;
    words += ch.words;
    pages += ch.measuredPages;
  }
  if (pages === 0) return DEFAULT_WORDS_PER_PAGE;
  return Math.min(MAX_WORDS_PER_PAGE, Math.max(MIN_WORDS_PER_PAGE, words / pages));
};

// why: every chapter opens on a left page, so its guess is a whole number of
//      spreads — the same rounding the reader applies.
const estimate = (words: number, perPage: number): number =>
  2 * Math.max(1, Math.ceil(words / (perPage * 2)));

/** Single source of the page numbers shown by the cover, the index and the reader. */
export const numberPages = (chapters: readonly Unnumbered[]): readonly ChapterSummary[] => {
  const perPage = wordsPerPage(chapters);
  let next = 1;
  return chapters.map(({ measuredPages, ...ch }) => {
    const pageCount = Math.max(1, measuredPages ?? estimate(ch.words, perPage));
    const pageStart = next;
    next += pageCount;
    return { ...ch, pageCount, pageStart, pageEnd: next - 1 };
  });
};

export interface VisiblePages {
  readonly first: number;
  readonly last: number;
  readonly total: number;
}

/**
 * Book-wide numbers for what the reader has on screen. `livePages` is the count
 * just measured for the open chapter, which wins over the stored one.
 */
export const visibleBookPages = (
  chapters: readonly ChapterSummary[],
  chapterId: string,
  view: { readonly spread: number; readonly perSpread: number; readonly livePages: number },
): VisiblePages => {
  const at = chapters.findIndex((c) => c.id === chapterId);
  const others = chapters.reduce((sum, c, i) => (i === at ? sum : sum + c.pageCount), 0);
  const before = chapters.slice(0, Math.max(0, at)).reduce((sum, c) => sum + c.pageCount, 0);
  const first = before + view.spread * view.perSpread + 1;
  return { first, last: first + view.perSpread - 1, total: others + view.livePages };
};
