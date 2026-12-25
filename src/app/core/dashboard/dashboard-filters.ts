import { extractEntityId } from '@core/routing/entity-slug';
import type { SearchHit } from '@core/search/search.types';
import type { BookChapterEntry, BookSummary } from '@features/books/models/book.types';
import type { GoalSummary } from '@features/goals/models/goal.types';
import type { ListSummary } from '@features/lists/models/list.types';
import type { NoteSummary } from '@features/notes/models/note.types';
import type { ReminderSummary } from '@features/reminders/models/reminder.types';
import type { TaskSummary } from '@features/tasks/models/task.types';
import type { WritingSummary } from '@features/writings/models/writing.types';

import type { DashboardRecentEntry } from './dashboard.types';

export const DASHBOARD_RECENT_LIMIT = 8;
// why: §evolution.md idea 1 — "resurfacing pasivo". 14 días es el punto en
//      que algo deja de ser "reciente" (ya no aparece en mergeRecentEntries
//      con su tope de 8) sin todavía ser tan viejo que perdió contexto.
export const DASHBOARD_RESURFACE_STALE_DAYS = 14;
export const DASHBOARD_RESURFACE_LIMIT = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

const PRIORITY_RANK: Record<GoalSummary['priority'], number> = { high: 0, med: 1, low: 2 };

// why: a finished task that was due today, or that was overdue and got finished today,
//      stays in the list struck through — otherwise ticking it makes the row vanish and
//      there is no way to undo a wrong click.
export const selectTodayTasks = (
  tasks: readonly TaskSummary[],
  today: string,
  localDayOf: (instant: string) => string,
): readonly TaskSummary[] =>
  tasks
    .filter((t) => {
      const due = earliestDue(t);
      if (due === null || due > today) return false;
      return (
        !t.done || t.dueDates.some((d) => sameDay(d, today)) || localDayOf(t.updatedAt) === today
      );
    })
    .sort(
      (a, b) =>
        Number(a.done) - Number(b.done) ||
        (earliestDue(a) ?? '').localeCompare(earliestDue(b) ?? '') ||
        a.title.localeCompare(b.title),
    );

const sameDay = (due: string, day: string): boolean => due.slice(0, 10) === day;

export const earliestDue = (t: TaskSummary): string | null =>
  t.dueDates.map((d) => d.slice(0, 10)).sort()[0] ?? null;

export const selectActiveGoals = (
  goals: readonly GoalSummary[],
  today: string,
): readonly GoalSummary[] =>
  goals
    .filter((g) => !g.completed)
    .sort((a, b) => goalRank(a, today) - goalRank(b, today) || a.title.localeCompare(b.title));

// why: vencidos primero, luego más próximos, sin fecha al final; prioridad
//      solo desempata dentro del mismo grupo de fecha.
const goalRank = (g: GoalSummary, today: string): number => {
  if (!g.deadline) return Number.POSITIVE_INFINITY;
  const deadline = g.deadline.slice(0, 10);
  const overdueBias = deadline < today ? -1e15 : 0;
  return overdueBias + Date.parse(deadline) + PRIORITY_RANK[g.priority] * 0.001;
};

// why: `now` is a local wall-clock text like `dueAt`, so both compare as strings.
export const selectUpcomingReminders = (
  reminders: readonly ReminderSummary[],
  now: string,
): readonly ReminderSummary[] =>
  reminders
    .filter((r) => !r.done && !r.paused && r.dueAt >= now)
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt));

// why: already rang and nobody answered. The scheduler toast only lives until it is
//      closed, so the phone layout of Hoy reads them from here.
export const selectRingingReminders = (
  reminders: readonly ReminderSummary[],
  now: string,
): readonly ReminderSummary[] =>
  reminders
    .filter((r) => !r.done && !r.paused && r.dueAt !== '' && r.dueAt < now)
    .sort((a, b) => b.dueAt.localeCompare(a.dueAt));

const noteToEntry = (n: NoteSummary): DashboardRecentEntry => ({
  id: n.id,
  kind: 'note',
  title: n.title,
  preview: n.preview,
  updatedAt: n.updatedAt,
  tags: n.tags,
});

const writingToEntry = (w: WritingSummary): DashboardRecentEntry => ({
  id: w.id,
  kind: 'writing',
  title: w.title,
  preview: w.preview,
  updatedAt: w.updatedAt,
  tags: w.tags,
  words: w.wordCount,
});

const listToEntry = (l: ListSummary): DashboardRecentEntry => ({
  id: l.id,
  kind: 'list',
  title: l.title,
  preview: l.previewItems.join(' · '),
  updatedAt: l.updatedAt,
  tags: l.tags,
  items: l.itemCount,
});

const bookChapterToEntry = (c: BookChapterEntry): DashboardRecentEntry => ({
  id: c.id,
  kind: 'book-chapter',
  title: c.title,
  preview: c.preview,
  updatedAt: c.updatedAt,
  tags: c.tags,
  bookId: c.bookId,
});

// why: a book you are writing is one thing to go back to, not one row per chapter.
export const latestChapterPerBook = (
  books: readonly BookSummary[],
  chapters: readonly BookChapterEntry[],
): readonly DashboardRecentEntry[] =>
  books.flatMap((book) => {
    const own = chapters.filter((c) => c.bookId === book.id);
    const last = own.reduce<BookChapterEntry | null>(
      (best, c) => (best && best.updatedAt >= c.updatedAt ? best : c),
      null,
    );
    if (!last) return [];
    return [
      { ...bookChapterToEntry(last), bookTitle: book.title, chapterNumber: own.indexOf(last) + 1 },
    ];
  });

export const mergeRecentEntries = (
  notes: readonly NoteSummary[],
  writings: readonly WritingSummary[],
  lists: readonly ListSummary[] = [],
  chapters: readonly DashboardRecentEntry[] = [],
): readonly DashboardRecentEntry[] =>
  [
    ...notes.map(noteToEntry),
    ...writings.map(writingToEntry),
    ...lists.map(listToEntry),
    ...chapters,
  ]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, DASHBOARD_RECENT_LIMIT);

// why: pool completo (sin tope ni orden) para que selectResurfaceEntries
//      decida qué mostrar — a diferencia de mergeRecentEntries, que ya
//      recorta y ordena por recencia porque ahí "reciente" es el criterio.
export const mergeResurfacePool = (
  notes: readonly NoteSummary[],
  writings: readonly WritingSummary[],
  lists: readonly ListSummary[],
  bookChapters: readonly BookChapterEntry[] = [],
): readonly DashboardRecentEntry[] => [
  ...notes.map(noteToEntry),
  ...writings.map(writingToEntry),
  ...lists.map(listToEntry),
  ...bookChapters.map(bookChapterToEntry),
];

// why: peso lineal por antigüedad (más viejo = más probable), sin reemplazo,
//      excluyendo lo ya mostrado en la sesión actual. Si la exclusión deja
//      el pool elegible vacío, se ignora (se "agotó" — mismo patrón que el
//      pool de objetivos de §13) para no trabar el widget en un dashboard
//      con pocas entidades stale.
export const selectResurfaceEntries = (
  pool: readonly DashboardRecentEntry[],
  excludedIds: ReadonlySet<string>,
  now: Date,
  random: () => number = Math.random,
): readonly DashboardRecentEntry[] => {
  const cutoff = now.getTime() - DASHBOARD_RESURFACE_STALE_DAYS * DAY_MS;
  const stale = pool.filter((e) => Date.parse(e.updatedAt) <= cutoff);
  const eligible = stale.filter((e) => !excludedIds.has(e.id));
  const source = eligible.length > 0 ? eligible : stale;
  return weightedSampleByAge(source, DASHBOARD_RESURFACE_LIMIT, now, random);
};

const weightedSampleByAge = (
  entries: readonly DashboardRecentEntry[],
  count: number,
  now: Date,
  random: () => number,
): readonly DashboardRecentEntry[] => {
  const remaining = entries.map((entry) => ({ entry, weight: ageDays(entry.updatedAt, now) }));
  const picked: DashboardRecentEntry[] = [];
  while (picked.length < count && remaining.length > 0) {
    const totalWeight = remaining.reduce((sum, r) => sum + r.weight, 0);
    let roll = random() * totalWeight;
    let index = remaining.length - 1;
    for (let i = 0; i < remaining.length; i++) {
      roll -= remaining[i]!.weight;
      if (roll <= 0) {
        index = i;
        break;
      }
    }
    picked.push(remaining[index]!.entry);
    remaining.splice(index, 1);
  }
  return picked;
};

const ageDays = (updatedAt: string, now: Date): number =>
  Math.max(1, (now.getTime() - Date.parse(updatedAt)) / DAY_MS);

// why: "related" mode's query context is whatever entity the user was on
//      right before landing on Hoy — found by id inside the same
//      resurface pool it's about to search against, not by kind (a
//      continuity route for a task/goal/image/file simply won't match
//      anything here, which is exactly the "no context" case).
export const resolveContinuityEntry = (
  previousRoute: string | null,
  pool: readonly DashboardRecentEntry[],
): DashboardRecentEntry | null => {
  if (!previousRoute) return null;
  const segment = previousRoute.split('/').filter(Boolean).pop();
  if (!segment) return null;
  const id = extractEntityId(segment);
  return pool.find((e) => e.id === id) ?? null;
};

// why: no similarity threshold — top-N search hits as-is (see
//      dashboard-evolution.md decision log), just excluding the query
//      entity itself and anything the search index knows about that isn't
//      in this particular pool (e.g. a stale/removed doc).
export const selectRelatedEntries = (
  pool: readonly DashboardRecentEntry[],
  hits: readonly SearchHit[],
  selfId: string,
  count: number,
): readonly DashboardRecentEntry[] => {
  const byId = new Map(pool.map((e) => [e.id, e]));
  const picked: DashboardRecentEntry[] = [];
  for (const hit of hits) {
    if (hit.id === selfId) continue;
    const entry = byId.get(hit.id);
    if (!entry) continue;
    picked.push(entry);
    if (picked.length >= count) break;
  }
  return picked;
};
