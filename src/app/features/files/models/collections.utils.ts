import { displayLabel, type FileCollectionSummary, type FileItem } from './file-collection.types';

const norm = (s: string): string => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim();

// why: a search looks in every folder, through collection names and file names; with
//      nothing typed the current folder decides.
export const visibleCollections = (
  all: readonly FileCollectionSummary[],
  folder: string,
  query: string,
): readonly FileCollectionSummary[] => {
  const q = norm(query);
  if (q === '') return all.filter((c) => c.folder === folder);
  return all.filter(
    (c) => norm(c.title).includes(q) || c.fileNames.some((n) => norm(n).includes(q)),
  );
};

// why: when only the collection's name matched, hiding all of its files would read
//      as "empty", so they all stay.
export const visibleItems = (items: readonly FileItem[], query: string): readonly FileItem[] => {
  const q = norm(query);
  if (q === '') return items;
  const hits = items.filter((i) => norm(displayLabel(i)).includes(q));
  return hits.length > 0 ? hits : items;
};
