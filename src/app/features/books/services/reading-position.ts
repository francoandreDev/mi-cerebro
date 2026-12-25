import type { BookSummary, ChapterRef } from '../models/book.types';

// why: where the person left off is a per-browser convenience (like the last route),
//      not part of the book: it never reaches the workspace folder.
const KEY = 'mc.books.lastRead';
const MAX_BOOKS = 50;

interface LastRead {
  readonly bookId: string;
  readonly chapterId: string;
}

const isLastRead = (v: unknown): v is LastRead =>
  typeof (v as LastRead | null)?.bookId === 'string' &&
  typeof (v as LastRead | null)?.chapterId === 'string';

/** Most recent first. */
export const loadLastRead = (): readonly LastRead[] => {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isLastRead) : [];
  } catch {
    return [];
  }
};

export const rememberLastRead = (bookId: string, chapterId: string): void => {
  const rest = loadLastRead().filter((r) => r.bookId !== bookId);
  localStorage.setItem(KEY, JSON.stringify([{ bookId, chapterId }, ...rest].slice(0, MAX_BOOKS)));
};

export interface ResumePoint {
  readonly chapter: ChapterRef;
  /** 1-based position in the book. */
  readonly number: number;
  readonly source: 'bookmark' | 'lastRead';
}

type Resumable = Pick<BookSummary, 'id' | 'chapters'> & {
  readonly bookmarkChapterId: string | null;
};

/** The bookmark wins: it was placed on purpose. */
export const resumePoint = (book: Resumable, lastRead: readonly LastRead[]): ResumePoint | null => {
  const lastId = lastRead.find((r) => r.bookId === book.id)?.chapterId ?? null;
  for (const [id, source] of [
    [book.bookmarkChapterId, 'bookmark'],
    [lastId, 'lastRead'],
  ] as const) {
    const at = book.chapters.findIndex((c) => c.id === id);
    const chapter = book.chapters[at];
    if (chapter) return { chapter, number: at + 1, source };
  }
  return null;
};

/** Book offered in "Seguir leyendo": the last one read, or else the latest with a bookmark. */
export const bookToResume = (
  books: readonly BookSummary[],
  lastRead: readonly LastRead[],
): { readonly book: BookSummary; readonly point: ResumePoint } | null => {
  const read = lastRead.flatMap((r) => books.find((b) => b.id === r.bookId) ?? []);
  const marked = books
    .filter((b) => b.bookmark !== null)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  for (const book of [...read, ...marked]) {
    const bookmarkChapterId = book.bookmark?.chapterId ?? null;
    const point = resumePoint(
      { id: book.id, chapters: book.chapters, bookmarkChapterId },
      lastRead,
    );
    if (point) return { book, point };
  }
  return null;
};
