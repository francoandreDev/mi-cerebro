import { beforeEach, describe, expect, it } from 'vitest';

import type { BookSummary } from '../models/book.types';
import { bookToResume, loadLastRead, rememberLastRead, resumePoint } from './reading-position';

const book = (id: string, updatedAt: string, bookmark: string | null = null): BookSummary =>
  ({
    id,
    updatedAt,
    bookmark: bookmark ? { chapterId: bookmark, blockId: 'x' } : null,
    chapters: ['1', '2', '3'].map((n) => ({ id: `${id}-${n}`, title: n, words: 10 })),
  }) as unknown as BookSummary;

beforeEach(() => localStorage.clear());

describe('reading position', () => {
  it('remembers one chapter per book, latest first, and survives corrupt storage', () => {
    rememberLastRead('a', 'a-1');
    rememberLastRead('b', 'b-1');
    rememberLastRead('a', 'a-2');
    expect(loadLastRead()).toEqual([
      { bookId: 'a', chapterId: 'a-2' },
      { bookId: 'b', chapterId: 'b-1' },
    ]);
    localStorage.setItem('mc.books.lastRead', '{oops');
    expect(loadLastRead()).toEqual([]);
  });

  it('prefers the bookmark over the last chapter opened', () => {
    const b = { ...book('a', '1'), bookmarkChapterId: 'a-2' };
    const last = [{ bookId: 'a', chapterId: 'a-3' }];
    expect(resumePoint(b, last)).toMatchObject({ number: 2, source: 'bookmark' });
    expect(resumePoint({ ...b, bookmarkChapterId: null }, last)).toMatchObject({
      number: 3,
      source: 'lastRead',
    });
    expect(resumePoint({ ...b, bookmarkChapterId: 'gone' }, [])).toBeNull();
  });

  it('offers the last book read, then the latest one with a bookmark', () => {
    const books = [book('a', '1', 'a-1'), book('b', '2', 'b-2'), book('c', '3')];
    expect(bookToResume(books, [])?.book.id).toBe('b');
    expect(bookToResume(books, [{ bookId: 'c', chapterId: 'c-3' }])?.book.id).toBe('c');
    expect(bookToResume(books, [{ bookId: 'c', chapterId: 'gone' }])?.book.id).toBe('b');
    expect(bookToResume([book('c', '3')], [])).toBeNull();
  });
});
