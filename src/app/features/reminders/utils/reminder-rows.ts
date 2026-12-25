import { DEVICE_TIMEZONE, wallClock } from '@core/dashboard/local-day';
import { nextSlotFor } from '@core/reminders/goal-cadence.utils';
import { inSentence, reminderDistance, type Translate } from '@core/reminders/reminder-text';
import type { Tag } from '@core/tags/tag.types';
import { shortDate } from '@shared/utils/short-date';

import type { RecurrenceUnit, ReminderSummary } from '../models/reminder.types';

export interface ReminderRow {
  readonly summary: ReminderSummary;
  readonly title: string;
  readonly time: string;
  readonly detail: string;
  /** It rang and nobody answered: the pigeon is back, waiting. */
  readonly waiting: boolean;
  /** Follows the date of a goal, a task or a writing. */
  readonly sourced: boolean;
}

export interface ReminderGroup {
  readonly key: string;
  readonly label: string;
  readonly rows: readonly ReminderRow[];
}

export interface ReminderFilter {
  readonly query: string;
  readonly from: string;
  readonly to: string;
}

export interface RowContext {
  readonly now: Date;
  readonly t: Translate;
  /** How long before its date each reminder starts to ping. */
  readonly leadMinutes: (r: ReminderSummary) => number;
}

export const isWaiting = (r: ReminderSummary, now: Date): boolean =>
  !r.done && !r.paused && r.dueAt !== '' && r.dueAt < wallClock(now);

export const matchesFilter = (r: ReminderSummary, f: ReminderFilter): boolean => {
  const q = f.query.trim().toLowerCase();
  if (q && !r.title.toLowerCase().includes(q) && !r.note.toLowerCase().includes(q)) return false;
  const day = r.dueAt.slice(0, 10);
  if (f.from && (day === '' || day < f.from)) return false;
  return !(f.to && (day === '' || day > f.to));
};

const UNIT_ONE = {
  day: 'reminders.recurrence.day',
  week: 'reminders.recurrence.week',
  month: 'reminders.recurrence.month',
  year: 'reminders.recurrence.year',
} as const satisfies Record<RecurrenceUnit, string>;

const recurrenceText = (r: ReminderSummary, t: Translate): string => {
  if (!r.recurrence) return '';
  const { every, unit } = r.recurrence;
  return every === 1 ? t(UNIT_ONE[unit]) : t(`today.reminders.every.${unit}`, { n: every });
};

const SOURCE_BADGE = {
  goal: 'reminders.sourceGoalBadge',
  'goal-dormant': 'reminders.toast.goalDormantTitle',
  task: 'reminders.sourceTaskBadge',
  writing: 'reminders.sourceWritingBadge',
} as const;

export const sourceBadge = (r: ReminderSummary, t: Translate): string =>
  r.sourceKind ? t(SOURCE_BADGE[r.sourceKind]) : '';

// why: today's reminders say how long is left; the others say when they start to ping,
//      which is what decides if the person will hear about them in time.
const statusText = (r: ReminderSummary, { now, t, leadMinutes }: RowContext): string => {
  if (r.paused) return t('today.reminders.paused');
  const isToday = r.dueAt.slice(0, 10) === wallClock(now).slice(0, 10);
  if (isToday || isWaiting(r, now) || !r.nextPingAt || r.nextPingAt >= r.dueAt) {
    return reminderDistance(r.dueAt, now, t);
  }
  const when = inSentence(r.nextPingAt, now, t);
  const first = nextSlotFor(r.dueAt, 0, leadMinutes(r));
  return t(first === r.nextPingAt ? 'today.reminders.starts' : 'today.reminders.nextPing', {
    when,
  });
};

export const toRow = (r: ReminderSummary, ctx: RowContext): ReminderRow => {
  const parts = [r.done ? '' : statusText(r, ctx), recurrenceText(r, ctx.t), sourceBadge(r, ctx.t)];
  return {
    summary: r,
    title: r.title || ctx.t('reminders.untitled'),
    time: /T0?(\d+:\d{2})/.exec(r.dueAt)?.[1] ?? '—',
    detail: parts.filter((p) => p !== '').join(' · '),
    waiting: isWaiting(r, ctx.now),
    sourced: r.sourceKind !== null,
  };
};

/** "Hoy", "Mañana", "Lunes 28", "Viernes 15 de enero", "Sin fecha". */
export const dayLabel = (day: string, now: Date, t: Translate): string => {
  if (day === '') return t('today.reminders.undated');
  const short = shortDate(day, 'day', now, DEVICE_TIMEZONE);
  if (['Hoy', 'Mañana', 'Ayer'].includes(short)) return short;
  const long = shortDate(day, 'long', now, DEVICE_TIMEZONE);
  return long.startsWith(short) ? `${short} ${Number(day.slice(8))}` : long;
};

export const groupByDay = (
  list: readonly ReminderSummary[],
  ctx: RowContext,
): readonly ReminderGroup[] => {
  const days = new Map<string, ReminderSummary[]>();
  for (const r of list) {
    const day = r.dueAt.slice(0, 10);
    days.set(day, [...(days.get(day) ?? []), r]);
  }
  return [...days.entries()]
    .sort(([a], [b]) => Number(a === '') - Number(b === '') || a.localeCompare(b))
    .map(([day, rows]) => ({
      key: `day:${day}`,
      label: dayLabel(day, ctx.now, ctx.t),
      rows: rows.sort((a, b) => a.dueAt.localeCompare(b.dueAt)).map((r) => toRow(r, ctx)),
    }));
};

// why: a reminder with several tags is listed once under each of them, same convention
//      as the page of a tag; the day goes into the detail because the heading lost it.
export const groupByTag = (
  list: readonly ReminderSummary[],
  tags: readonly Tag[],
  ctx: RowContext,
): readonly ReminderGroup[] => {
  const rowOf = (r: ReminderSummary): ReminderRow => {
    const row = toRow(r, ctx);
    const day = dayLabel(r.dueAt.slice(0, 10), ctx.now, ctx.t);
    return { ...row, detail: row.detail ? `${day} · ${row.detail}` : day };
  };
  const groups = tags
    .map((tag) => ({
      key: `tag:${tag.id}`,
      label: tag.label,
      rows: list.filter((r) => r.tags.includes(tag.id)).map(rowOf),
    }))
    .filter((g) => g.rows.length > 0)
    .sort((a, b) => a.label.localeCompare(b.label));
  const known = new Set(tags.map((tag) => tag.id));
  const loose = list.filter((r) => !r.tags.some((id) => known.has(id))).map(rowOf);
  if (loose.length === 0) return groups;
  return [...groups, { key: 'untagged', label: ctx.t('reminders.category.untagged'), rows: loose }];
};
