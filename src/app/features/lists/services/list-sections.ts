import type { Tag } from '@core/tags/tag.types';

import type { ListSummary } from '../models/list.types';

export type ListOrder = 'recent' | 'alpha' | 'tag';

export interface ListSection {
  readonly key: string;
  readonly label: string;
  readonly color?: string | undefined;
  readonly lists: readonly ListSummary[];
}

export const ALPHABET = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ', '#'] as const;
export const UNTAGGED_KEY = '__untagged__';

export const plain = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const byTitle = (a: ListSummary, b: ListSummary): number =>
  plain(a.title).localeCompare(plain(b.title));

const firstLetter = (title: string): string => {
  const letter = title.trim().charAt(0).toUpperCase();
  if (letter === 'Ñ') return letter;
  const ascii = plain(letter).toUpperCase();
  return /^[A-Z]$/.test(ascii) ? ascii : '#';
};

export const matchesQuery = (list: ListSummary, query: string): boolean => {
  const q = plain(query.trim());
  return q === '' || plain(`${list.title} ${list.previewItems.join(' ')}`).includes(q);
};

export const recentFirst = (lists: readonly ListSummary[]): readonly ListSummary[] =>
  [...lists].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

export const alphaSections = (lists: readonly ListSummary[]): readonly ListSection[] =>
  ALPHABET.map((key) => ({
    key,
    label: key,
    lists: lists.filter((l) => firstLetter(l.title) === key).sort(byTitle),
  })).filter((s) => s.lists.length > 0);

export const tagSections = (
  lists: readonly ListSummary[],
  tags: readonly Tag[],
  untaggedLabel: string,
): readonly ListSection[] => {
  const known = new Set(tags.map((t) => t.id));
  const sections: readonly ListSection[] = [
    ...tags.map((t) => ({
      key: t.id,
      label: t.label,
      color: t.color,
      lists: lists.filter((l) => l.tags.includes(t.id)).sort(byTitle),
    })),
    {
      key: UNTAGGED_KEY,
      label: untaggedLabel,
      lists: lists.filter((l) => !l.tags.some((id) => known.has(id))).sort(byTitle),
    },
  ];
  return sections.filter((s) => s.lists.length > 0);
};
