import type { TaskSummary } from '../models/task.types';

export type Bucket = 'today' | 'week' | 'backlog';

export interface BucketedTask {
  readonly summary: TaskSummary;
  readonly bucket: Bucket;
  readonly overdue: boolean;
}

export interface TaskBuckets {
  readonly today: readonly BucketedTask[];
  readonly week: readonly BucketedTask[];
  readonly backlog: readonly BucketedTask[];
}

// why: "esta semana" se define explícitamente como los próximos 7 días desde
//      hoy, no "hasta domingo" — evita ambigüedad cross-locale y desplazos
//      semanales raros cerca del fin de semana.
const WEEK_DAYS = 7;

// why: the day boundary is the user's, not UTC's — in the Americas the evening is
//      already "tomorrow" in UTC and today's tasks would show up as overdue.
export const isoDay = (date: Date, timezone: string): string =>
  date.toLocaleDateString('sv-SE', { timeZone: timezone });

export const bucketTasks = (
  tasks: readonly TaskSummary[],
  now: Date,
  timezone = 'UTC',
): TaskBuckets => {
  const today = isoDay(now, timezone);
  const weekCutoff = addDays(today, WEEK_DAYS);
  const out = { today: [], week: [], backlog: [] } as Record<Bucket, BucketedTask[]>;
  for (const summary of tasks) {
    const due = dueDay(summary);
    const bucket: Bucket =
      due === null || due > weekCutoff ? 'backlog' : due <= today ? 'today' : 'week';
    const overdue = due !== null && due < today && !summary.done;
    out[bucket].push({ summary, bucket, overdue });
  }
  return out;
};

const UNDATED = '9999-12-31';

// Soonest first, undated last; the manual position decides between equals.
export const sortByDue = (entries: readonly BucketedTask[]): readonly BucketedTask[] =>
  entries
    .map((entry, i) => ({ entry, i, due: dueDay(entry.summary) ?? UNDATED }))
    .sort((a, b) => Number(a.due > b.due) - Number(a.due < b.due) || a.i - b.i)
    .map((x) => x.entry);

/** The task right above `id` that it can be moved past: same due day, so the date order holds. */
export const taskAbove = (entries: readonly BucketedTask[], id: string): BucketedTask | null => {
  const i = entries.findIndex((e) => e.summary.id === id);
  const above = entries[i - 1];
  const self = entries[i];
  return above && self && dueDay(above.summary) === dueDay(self.summary) ? above : null;
};

const dueDay = (s: TaskSummary): string | null => s.dueDates[0]?.slice(0, 10) ?? null;

export const bucketToDueDate = (bucket: Bucket, now: Date, timezone = 'UTC'): readonly string[] => {
  const today = isoDay(now, timezone);
  if (bucket === 'today') return [today];
  // why: para "esta semana" cae al cuarto día desde hoy (mitad del rango de 7
  //      días) — un default razonable que el usuario puede ajustar luego.
  if (bucket === 'week') return [addDays(today, 3)];
  return [];
};

const addDays = (iso: string, n: number): string => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
