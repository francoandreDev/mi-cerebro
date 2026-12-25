import type { WritingSummary } from '../models/writing.types';

export type WritingSort = 'updated' | 'title' | 'wordCount';
export type WritingView = 'table' | 'shelf' | 'list';

export interface WritingGroup {
  readonly key: string;
  /** Empty when the writings are not grouped. */
  readonly label: string;
  readonly items: readonly WritingSummary[];
}

export interface WritingFilter {
  readonly query: string;
  readonly tagIds: ReadonlySet<string>;
}

const fold = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export const inFolder = (
  list: readonly WritingSummary[],
  folder: string,
  deep: boolean,
): readonly WritingSummary[] =>
  list.filter(
    (w) => w.folder === folder || (deep && (folder === '' || w.folder.startsWith(`${folder}/`))),
  );

export const filterWritings = (
  list: readonly WritingSummary[],
  { query, tagIds }: WritingFilter,
): readonly WritingSummary[] => {
  const q = fold(query.trim());
  return list.filter(
    (w) =>
      (tagIds.size === 0 || w.tags.some((id) => tagIds.has(id))) &&
      (q === '' || fold(`${w.title} ${w.preview}`).includes(q)),
  );
};

const COMPARE: Readonly<Record<WritingSort, (a: WritingSummary, b: WritingSummary) => number>> = {
  updated: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  title: (a, b) => a.title.localeCompare(b.title, 'es'),
  wordCount: (a, b) => b.wordCount - a.wordCount || b.updatedAt.localeCompare(a.updatedAt),
};

export const sortWritings = (
  list: readonly WritingSummary[],
  sort: WritingSort,
): readonly WritingSummary[] => [...list].sort(COMPARE[sort]);

export const groupByFolder = (
  list: readonly WritingSummary[],
  rootLabel: string,
): readonly WritingGroup[] =>
  [...new Set(list.map((w) => w.folder))]
    // why: writings without a folder close the list instead of opening it.
    .sort((a, b) => Number(a === '') - Number(b === '') || a.localeCompare(b, 'es'))
    .map((folder) => ({
      key: folder,
      label: folder || rootLabel,
      items: list.filter((w) => w.folder === folder),
    }));
