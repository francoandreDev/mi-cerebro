// "Before / now" of an entity in plain words. Works on the raw JSON of both
// sides and leaves out everything a person does not write (ids, stamps, order).

import { diffLines } from 'diff';

import type { TranslationKey } from '@core/i18n/i18n.types';
import { asTagArray, diffAnchoredItems, tipTapToText } from '@features/history/services/diff.utils';

import type { Translate } from './change-summary';

export interface ChangePair {
  readonly label: string | null;
  readonly before: string | null;
  readonly after: string | null;
}

export interface ReadableContext {
  readonly t: Translate;
  readonly tagName: (id: string) => string | null;
  readonly date: (value: string) => string;
}

type Raw = Record<string, unknown>;
type FieldFormat = (value: unknown, ctx: ReadableContext) => string | null;

const MAX_TEXT = 420;
const FOCUS_CONTEXT = 140;

const yesNo: FieldFormat = (v, { t }) => t(v === true ? 'backup.field.yes' : 'backup.field.no');
const text: FieldFormat = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null);
const date: FieldFormat = (v, ctx) => (typeof v === 'string' && v ? ctx.date(v) : null);
const dates: FieldFormat = (v, ctx) =>
  Array.isArray(v) && v.length > 0 ? v.map((d) => ctx.date(String(d))).join(', ') : null;
const amount: FieldFormat = (v) => (Array.isArray(v) ? String(v.length) : null);
const priority: FieldFormat = (v, { t }) =>
  v === 'high' || v === 'med' || v === 'low'
    ? t(`backup.field.priority.${v}` as TranslationKey)
    : null;
const steps: FieldFormat = (v, { t }) => {
  if (!Array.isArray(v) || v.length === 0) return null;
  return (v as readonly Raw[])
    .map((s) => {
      const name = String(s['title'] ?? '');
      return s['done'] === true ? t('backup.field.stepDone', { name }) : name;
    })
    .join(', ');
};

const FIELDS: readonly (readonly [string, TranslationKey, FieldFormat])[] = [
  ['done', 'backup.field.done', yesNo],
  ['completed', 'backup.field.completed', yesNo],
  ['dueDates', 'backup.field.dueDates', dates],
  ['dueAt', 'backup.field.dueAt', date],
  ['deadline', 'backup.field.deadline', date],
  ['deadlineTime', 'backup.field.deadlineTime', text],
  ['priority', 'backup.field.priority', priority],
  ['steps', 'backup.field.steps', steps],
  ['paused', 'backup.field.paused', yesNo],
  ['note', 'backup.field.note', text],
  ['subtitle', 'backup.field.subtitle', text],
  ['synopsis', 'backup.field.synopsis', text],
  ['images', 'backup.field.images', amount],
  ['items', 'backup.field.files', amount],
];

export function readablePairs(
  filepath: string,
  before: unknown,
  after: unknown,
  ctx: ReadableContext,
): readonly ChangePair[] {
  const folder = filepath.split('/')[0];
  if (folder === 'drafts' || folder === 'comments') {
    return diffAnchoredItems(before, after, folder).map((item) => ({
      label: null,
      before: item.before,
      after: item.after,
    }));
  }
  const b = asRecord(before);
  const a = asRecord(after);
  return [
    ...titlePair(b, a, ctx),
    ...bodyPairs(tipTapToText(b?.['body']), tipTapToText(a?.['body'])),
    ...tagsPair(b, a, ctx),
    ...fieldPairs(b, a, ctx),
  ];
}

function titlePair(b: Raw | null, a: Raw | null, { t }: ReadableContext): readonly ChangePair[] {
  // why: when one side does not exist the title is already the heading.
  if (!b || !a || b['title'] === a['title']) return [];
  return [
    {
      label: t('backup.field.title'),
      before: String(b['title'] ?? '') || null,
      after: String(a['title'] ?? '') || null,
    },
  ];
}

export function bodyPairs(before: string, after: string): readonly ChangePair[] {
  const pairs: ChangePair[] = [];
  let removed: string | null = null;
  const push = (b: string | null, a: string | null): void => {
    if (b || a) pairs.push({ label: null, ...focusChange(b, a) });
  };
  for (const part of diffLines(endLine(before), endLine(after))) {
    const value = part.value.replace(/\n{2,}/g, '\n').trim() || null;
    if (part.removed) {
      push(removed, null);
      removed = value;
    } else if (part.added) {
      push(removed, value);
      removed = null;
    } else {
      push(removed, null);
      removed = null;
    }
  }
  push(removed, null);
  return pairs;
}

function tagsPair(b: Raw | null, a: Raw | null, ctx: ReadableContext): readonly ChangePair[] {
  const names = (raw: Raw | null): string =>
    (asTagArray(raw?.['tags']) ?? [])
      .map((id) => ctx.tagName(id))
      .filter((n): n is string => n !== null)
      .sort((x, y) => x.localeCompare(y))
      .join(', ');
  const before = names(b);
  const after = names(a);
  if (before === after) return [];
  return [{ label: ctx.t('backup.field.tags'), before: before || null, after: after || null }];
}

function fieldPairs(b: Raw | null, a: Raw | null, ctx: ReadableContext): readonly ChangePair[] {
  const out: ChangePair[] = [];
  for (const [key, label, format] of FIELDS) {
    const before = b && key in b ? format(b[key], ctx) : null;
    const after = a && key in a ? format(a[key], ctx) : null;
    if (before === after) continue;
    // why: a new task that says "Hecha: no" tells nothing.
    if ((!b || !a) && format === yesNo && (before ?? after) === yesNo(false, ctx)) continue;
    out.push({ label: ctx.t(label), before, after });
  }
  return out;
}

/** Long paragraphs are cut around the part that changed. */
export function focusChange(
  before: string | null,
  after: string | null,
): { readonly before: string | null; readonly after: string | null } {
  if ((before?.length ?? 0) <= MAX_TEXT && (after?.length ?? 0) <= MAX_TEXT) {
    return { before, after };
  }
  let start = 0;
  if (before && after) {
    const shortest = Math.min(before.length, after.length);
    while (start < shortest && before[start] === after[start]) start++;
  }
  const from = Math.max(0, start - FOCUS_CONTEXT);
  return { before: cut(before, from), after: cut(after, from) };
}

function cut(value: string | null, from: number): string | null {
  if (value === null) return null;
  const end = from + MAX_TEXT;
  return `${from > 0 ? '…' : ''}${value.slice(from, end).trim()}${end < value.length ? '…' : ''}`;
}

const endLine = (s: string): string => (s === '' || s.endsWith('\n') ? s : `${s}\n`);

const asRecord = (raw: unknown): Raw | null =>
  raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Raw) : null;
