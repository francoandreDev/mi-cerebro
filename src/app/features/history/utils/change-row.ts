// Puts a commit into the words of the list: a title, and what kind of things changed.

import {
  changeKindOf,
  changeTitle,
  describeChanges,
  kindCountsText,
  meaningfulChanges,
  sortByKind,
  type ChangeKind,
  type ChangedPath,
  type KindCount,
  type Translate,
} from '@core/versioning/change-summary';

import type { CommitEntry } from '../services/history.types';

/** What the list needs to know of a commit; read lazily from git. */
export interface ChangeDigest {
  readonly parent: string | null;
  readonly changes: readonly ChangedPath[];
  readonly title: string;
}

export interface ChangeRow {
  readonly oid: string;
  readonly date: Date;
  readonly title: string;
  readonly summary: string;
  readonly milestones: readonly string[];
}

const KIND_BY_WORD: Readonly<Record<string, ChangeKind>> = {
  note: 'note',
  task: 'task',
  goal: 'goal',
  list: 'list',
  writing: 'writing',
  image: 'image',
  file: 'file',
  track: 'music',
  reminder: 'reminder',
  book: 'book',
  draft: 'draft',
  comment: 'comment',
  'tags.json': 'tag',
};

/** Reads "auto: 3 notes, 1 task (stamp) [reason]", the message autocommit writes. */
export function countsFromMessage(message: string): readonly KindCount[] {
  const body = /^auto:\s*([^([]+)/.exec(message)?.[1];
  if (!body) return [];
  return body.split(',').flatMap((part) => {
    const match = /^\s*(\d+)\s+(\S+)/.exec(part);
    if (!match) return [];
    const kind = KIND_BY_WORD[match[2]!] ?? KIND_BY_WORD[match[2]!.replace(/s$/, '')];
    return [{ kind: kind ?? 'internal', n: Number(match[1]) }];
  });
}

/** First line of a commit in plain words, for the year views. */
export function plainSubject(message: string, t: Translate): string {
  const counts = countsFromMessage(message);
  if (counts.length > 0) return kindCountsText(counts, t);
  const subject = message.split('\n', 1)[0]!;
  if (/^restore: snapshot completo/.test(subject)) return t('backup.history.title.restoreAll');
  if (subject.startsWith('before-restore:')) {
    return t('backup.history.sub.before', { what: '' }).trim();
  }
  const side = /^(?:auto \[[^\]]+\]|accept-draft):\s*(.+?)\s*(?:\(|$)/.exec(subject)?.[1];
  const path = /^(?:restore|merge): (\S+\.\S+)/.exec(subject)?.[1];
  return side ?? (path ? changeTitle(path, null, t) : subject);
}

/** Commits where only the app's own files moved: nothing a person would look for. */
export function isInternalOnly(entry: CommitEntry, digest: ChangeDigest | undefined): boolean {
  if (digest) {
    // An empty change list counts too: joining into the active variant leaves a
    // second commit with nothing new in it.
    return digest.changes.every((c) => changeKindOf(c.filepath) === 'internal');
  }
  const counts = countsFromMessage(entry.message);
  return counts.length > 0 && counts.every((c) => c.kind === 'internal');
}

/** Comments and drafts live in branches of their own and are not restored from here. */
export function isSideBranch(changes: readonly ChangedPath[]): boolean {
  return changes.length > 0 && changes.every((c) => /^(drafts|comments)\//.test(c.filepath));
}

/**
 * What "Restaurar esta versión" writes. Deleted things only count when there is
 * nothing else. The tag list stays out: an old one would drop the tags created
 * later, which other notes already use.
 */
export function restorableFiles(changes: readonly ChangedPath[]): readonly ChangedPath[] {
  if (isSideBranch(changes)) return [];
  const content = changes.filter((c) => {
    const kind = changeKindOf(c.filepath);
    return kind !== 'internal' && kind !== 'tag' && kind !== 'draft' && kind !== 'comment';
  });
  const present = content.filter((c) => c.status !== 'deleted');
  return present.length > 0 ? present : content;
}

export function mainChange(changes: readonly ChangedPath[]): ChangedPath | null {
  return sortByKind(meaningfulChanges(changes))[0] ?? null;
}

export function toChangeRow(
  entry: CommitEntry,
  digest: ChangeDigest | undefined,
  milestones: readonly string[],
  t: Translate,
): ChangeRow {
  return {
    oid: entry.oid,
    date: entry.date,
    title: titleFor(entry, digest, t),
    summary: summaryFor(entry, digest, t),
    milestones,
  };
}

function titleFor(entry: CommitEntry, digest: ChangeDigest | undefined, t: Translate): string {
  const message = entry.message;
  if (/^restore: snapshot completo/.test(message)) return t('backup.history.title.restoreAll');
  if (digest?.parent === null) return t('backup.history.title.first');
  if (digest?.title) return digest.title;
  const label = /^(?:auto \[[^\]]+\]|accept-draft):\s*(.+?)\s*(?:\(|$)/.exec(message)?.[1];
  if (label) return label;
  const path = /^(?:restore|merge): (\S+\.\S+)/.exec(message)?.[1];
  return path ? changeTitle(path, null, t) : t('backup.history.title.unknown');
}

function summaryFor(entry: CommitEntry, digest: ChangeDigest | undefined, t: Translate): string {
  const counts = countsFromMessage(entry.message);
  const what = digest
    ? describeChanges(digest.changes, t)
    : counts.length > 0
      ? kindCountsText(counts, t)
      : '';
  if (entry.message.startsWith('restore:')) return t('backup.history.sub.restored', { what });
  if (entry.message.startsWith('before-restore:')) return t('backup.history.sub.before', { what });
  const name = entry.mergeGroup?.fromName;
  return name ? t('backup.history.sub.merged', { name, what }) : what;
}
