import type { CatalogShelf } from '../components/book-catalog-overlay.component';
import type { BookSummary, ChapterRef } from '../models/book.types';

export interface ChapterHit {
  readonly book: BookSummary;
  readonly chapter: ChapterRef;
}

const fold = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

// why: folders are stored as lowercase slugs; only the label is dressed up.
export const folderLabel = (folder: string, unshelved: string): string =>
  folder === ''
    ? unshelved
    : folder
        .split('/')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' / ');

/** Books whose title, or the title of one of their chapters, contains the text. */
export const filterBooks = (
  books: readonly BookSummary[],
  query: string,
): readonly BookSummary[] => {
  const q = fold(query);
  if (q === '') return books;
  return books.filter(
    (b) => fold(b.title).includes(q) || b.chapters.some((c) => fold(c.title).includes(q)),
  );
};

export const chapterHits = (
  books: readonly BookSummary[],
  query: string,
): readonly ChapterHit[] => {
  const q = fold(query);
  if (q === '') return [];
  return books.flatMap((book) =>
    book.chapters.filter((c) => fold(c.title).includes(q)).map((chapter) => ({ book, chapter })),
  );
};

export const isInsideFolder = (folder: string, parent: string): boolean =>
  parent === '' || folder === parent || folder.startsWith(`${parent}/`);

// why: '' (sin estante) siempre queda primero, ajeno al anclado — el resto
//      de los estantes anclados sube al tope (alfabético entre sí), y los
//      no anclados quedan alfabéticos detrás, sin importar cuántos haya.
export const sortNamedFoldersPinnedFirst = <S extends { readonly folder: string }>(
  named: readonly S[],
  pinnedFolders: ReadonlySet<string>,
): readonly S[] =>
  [...named].sort((a, b) => {
    const aPinned = pinnedFolders.has(a.folder);
    const bPinned = pinnedFolders.has(b.folder);
    if (aPinned !== bPinned) return aPinned ? -1 : 1;
    return a.folder.localeCompare(b.folder);
  });

/** One shelf per folder, empty ones included: an empty shelf is where a book can be dropped. */
export const buildShelves = (
  books: readonly BookSummary[],
  folders: readonly string[],
  pinnedFolders: ReadonlySet<string>,
  unshelved: string,
): readonly CatalogShelf[] => {
  const byFolder = new Map<string, BookSummary[]>([['', []]]);
  for (const folder of folders) byFolder.set(folder, []);
  for (const book of books) {
    const shelf = byFolder.get(book.folder);
    if (shelf) shelf.push(book);
    else byFolder.set(book.folder, [book]);
  }
  const shelves = [...byFolder].map(([folder, list]) => ({
    folder,
    label: folderLabel(folder, unshelved),
    books: list,
    pinned: pinnedFolders.has(folder),
  }));
  return [
    ...shelves.filter((s) => s.folder === ''),
    ...sortNamedFoldersPinnedFirst(
      shelves.filter((s) => s.folder !== ''),
      pinnedFolders,
    ),
  ];
};
