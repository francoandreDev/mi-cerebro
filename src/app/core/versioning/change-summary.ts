// Turns repository paths and entity JSON into words a person recognises:
// "1 nota y 2 tareas", "Cuaderno de Bolonia". Shared by /history and /variants.

import type { TranslationKey } from '@core/i18n/i18n.types';

export type ChangeKind =
  | 'note'
  | 'writing'
  | 'chapter'
  | 'book'
  | 'task'
  | 'goal'
  | 'list'
  | 'image'
  | 'file'
  | 'reminder'
  | 'music'
  | 'draft'
  | 'comment'
  | 'tag'
  | 'internal';

export interface ChangedPath {
  readonly filepath: string;
  readonly status: 'added' | 'modified' | 'deleted';
}

export interface KindCount {
  readonly kind: ChangeKind;
  readonly n: number;
}

export type Translate = (key: TranslationKey, params?: Record<string, string | number>) => string;

const KIND_ORDER: readonly ChangeKind[] = [
  'note',
  'writing',
  'chapter',
  'book',
  'task',
  'goal',
  'list',
  'image',
  'file',
  'reminder',
  'music',
  'draft',
  'comment',
  'tag',
  'internal',
];

const KIND_BY_FOLDER: Readonly<Record<string, ChangeKind>> = {
  notes: 'note',
  writings: 'writing',
  books: 'book',
  tasks: 'task',
  goals: 'goal',
  lists: 'list',
  images: 'image',
  files: 'file',
  reminders: 'reminder',
  music: 'music',
  drafts: 'draft',
  comments: 'comment',
  'tags.json': 'tag',
};

const FEMININE: ReadonlySet<ChangeKind> = new Set(['note', 'task', 'goal', 'list', 'image', 'tag']);

/** Spanish adjectives agree with the noun: pick the `.f` or `.m` text. */
export const genderOf = (kind: ChangeKind): 'f' | 'm' => (FEMININE.has(kind) ? 'f' : 'm');
/** Files that describe their folder: they only count when nothing else in it changed. */
const CONTAINER_FILE = /\/_[a-z]+\.json$/;
const MAX_KINDS_IN_TEXT = 3;

export function changeKindOf(filepath: string): ChangeKind {
  if (filepath.endsWith('.tmp')) return 'internal';
  if (/^books\/.+\/chapters\/[^/]+$/.test(filepath)) return 'chapter';
  return KIND_BY_FOLDER[filepath.split('/')[0] ?? ''] ?? 'internal';
}

export function isContainerFile(filepath: string): boolean {
  return CONTAINER_FILE.test(filepath);
}

/** Drops the folder descriptor when something inside that same folder changed too. */
export function meaningfulChanges<T extends { readonly filepath: string }>(
  changes: readonly T[],
): readonly T[] {
  return changes.filter((c) => {
    if (!isContainerFile(c.filepath)) return true;
    const folder = c.filepath.slice(0, c.filepath.lastIndexOf('/') + 1);
    return !changes.some(
      (o) => o !== c && o.filepath.startsWith(folder) && !o.filepath.endsWith('.tmp'),
    );
  });
}

export function sortByKind<T extends { readonly filepath: string }>(
  changes: readonly T[],
): readonly T[] {
  const rank = (c: T): number => KIND_ORDER.indexOf(changeKindOf(c.filepath));
  return [...changes].sort((a, b) => rank(a) - rank(b) || a.filepath.localeCompare(b.filepath));
}

export function countKinds(changes: readonly { readonly filepath: string }[]): KindCount[] {
  const counts = new Map<ChangeKind, number>();
  for (const { filepath } of meaningfulChanges(changes)) {
    const kind = changeKindOf(filepath);
    counts.set(kind, (counts.get(kind) ?? 0) + 1);
  }
  return KIND_ORDER.filter((k) => counts.has(k)).map((kind) => ({ kind, n: counts.get(kind)! }));
}

/** "1 nota", "1 nota y 2 tareas", "4 notas, 2 tareas, 1 meta y más". */
export function kindCountsText(counts: readonly KindCount[], t: Translate): string {
  const content = counts.filter((c) => c.kind !== 'internal');
  if (content.length === 0) return t('backup.change.internal');
  const words = content.map(({ kind, n }) =>
    t(`backup.change.${kind}.${n === 1 ? 'one' : 'many'}` as TranslationKey, { n }),
  );
  if (words.length > MAX_KINDS_IN_TEXT) {
    return t('backup.change.more', { list: words.slice(0, MAX_KINDS_IN_TEXT).join(', ') });
  }
  if (words.length === 1) return words[0]!;
  return t('backup.change.join', { list: words.slice(0, -1).join(', '), last: words.at(-1)! });
}

/** Same words, plus "editada" / "nueva" / "borrada" when a single thing changed. */
export function describeChanges(changes: readonly ChangedPath[], t: Translate): string {
  const own = changes.filter((c) => changeKindOf(c.filepath) !== 'internal');
  const counts = countKinds(own);
  const text = kindCountsText(counts, t);
  const only = counts.length === 1 && counts[0]!.n === 1 ? counts[0]! : null;
  if (!only || only.kind === 'tag' || only.kind === 'music') return text;
  const status = meaningfulChanges(own)[0]!.status;
  return `${text} ${t(`backup.change.${status}.${genderOf(only.kind)}` as TranslationKey)}`;
}

/** The name shown for a file: its own title, or the readable part of its path. */
export function entityTitle(filepath: string, raw: unknown): string {
  const title = (raw as { title?: unknown } | null | undefined)?.title;
  if (typeof title === 'string' && title.trim()) return title.trim();
  const parts = filepath.split('/');
  const file = parts.at(-1) ?? filepath;
  // why: inside a gallery or a file collection the file name is an id; the
  //      folder above is the part that carries the person's words.
  const up = file.startsWith('_') ? 2 : /^(items|thumbs)$/.test(parts.at(-2) ?? '') ? 3 : 1;
  const named = parts.at(-up) ?? file;
  const words = named
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[-_]+/g, ' ')
    .trim();
  return words ? words[0]!.toUpperCase() + words.slice(1) : filepath;
}

export function parseJson(blob: Uint8Array | null): unknown {
  if (!blob) return null;
  try {
    return JSON.parse(new TextDecoder().decode(blob)) as unknown;
  } catch {
    return null;
  }
}

/** Title for a row: the entity's name, or plain words for files without one. */
export function changeTitle(filepath: string, raw: unknown, t: Translate): string {
  const kind = changeKindOf(filepath);
  if (kind === 'internal' || kind === 'tag' || kind === 'music') {
    return kindCountsText([{ kind, n: 1 }], t);
  }
  return entityTitle(filepath, raw);
}
