import { describe, expect, it } from 'vitest';

import type { BookSummary } from '../models/book.types';
import {
  buildShelves,
  chapterHits,
  filterBooks,
  folderLabel,
  isInsideFolder,
  sortNamedFoldersPinnedFirst,
} from './bookshelf-projections';

const shelf = (folder: string) => ({ folder, books: [] as never[] });
const book = (id: string, folder: string, title: string, chapters: string[] = []): BookSummary =>
  ({
    id,
    folder,
    title,
    chapters: chapters.map((t) => ({ id: `${id}-${t}`, title: t, words: 1 })),
  }) as unknown as BookSummary;

const BOOKS = [
  book('a', '', 'Cuaderno de Bolonia', ['Llegada', 'Los pórticos']),
  book('b', 'novelas', 'El faro apagado', ['Domingo']),
  book('c', 'novelas/cortas', 'Verano corto'),
];

describe('sortNamedFoldersPinnedFirst', () => {
  it('keeps alphabetical order when nothing is pinned', () => {
    const out = sortNamedFoldersPinnedFirst(
      [shelf('Sci-fi'), shelf('Ensayos'), shelf('Poesía')],
      new Set(),
    );
    expect(out.map((s) => s.folder)).toEqual(['Ensayos', 'Poesía', 'Sci-fi']);
  });

  it('pushes pinned folders to the top, alphabetical among themselves', () => {
    const out = sortNamedFoldersPinnedFirst(
      [shelf('Sci-fi'), shelf('Ensayos'), shelf('Poesía'), shelf('Anotados')],
      new Set(['Poesía', 'Sci-fi']),
    );
    expect(out.map((s) => s.folder)).toEqual(['Poesía', 'Sci-fi', 'Anotados', 'Ensayos']);
  });

  it('does not mutate the input array', () => {
    const input = [shelf('B'), shelf('A')];
    sortNamedFoldersPinnedFirst(input, new Set(['B']));
    expect(input.map((s) => s.folder)).toEqual(['B', 'A']);
  });
});

describe('buildShelves', () => {
  it('puts the unshelved books first and keeps empty folders as shelves', () => {
    const out = buildShelves(
      BOOKS,
      ['estudio', 'novelas', 'novelas/cortas'],
      new Set(['novelas']),
      'Sin estante',
    );
    expect(out.map((s) => [s.label, s.books.length, s.pinned])).toEqual([
      ['Sin estante', 1, false],
      ['Novelas', 1, true],
      ['Estudio', 0, false],
      ['Novelas / Cortas', 1, false],
    ]);
  });
});

describe('search', () => {
  it('finds a book by its title or by a chapter, ignoring accents', () => {
    expect(filterBooks(BOOKS, 'FARO').map((b) => b.id)).toEqual(['b']);
    expect(filterBooks(BOOKS, 'porticos').map((b) => b.id)).toEqual(['a']);
    expect(filterBooks(BOOKS, '  ')).toHaveLength(3);
  });

  it('lists the matching chapters with their book', () => {
    const hits = chapterHits(BOOKS, 'pórt');
    expect(hits.map((h) => [h.book.id, h.chapter.title])).toEqual([['a', 'Los pórticos']]);
    expect(chapterHits(BOOKS, '')).toEqual([]);
  });
});

describe('folders', () => {
  it('labels nested folders and tells which ones hang from another', () => {
    expect(folderLabel('novelas/cortas', '-')).toBe('Novelas / Cortas');
    expect(isInsideFolder('novelas/cortas', 'novelas')).toBe(true);
    expect(isInsideFolder('novelas-viejas', 'novelas')).toBe(false);
  });
});
