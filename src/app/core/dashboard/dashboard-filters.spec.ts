import { describe, expect, it } from 'vitest';

import type { SearchHit } from '@core/search/search.types';
import type { BookChapterEntry, BookSummary } from '@features/books/models/book.types';
import type { GoalSummary } from '@features/goals/models/goal.types';
import type { ListSummary } from '@features/lists/models/list.types';
import type { NoteSummary } from '@features/notes/models/note.types';
import type { ReminderSummary } from '@features/reminders/models/reminder.types';
import type { TaskSummary } from '@features/tasks/models/task.types';
import type { WritingSummary } from '@features/writings/models/writing.types';

import {
  latestChapterPerBook,
  mergeRecentEntries,
  mergeResurfacePool,
  resolveContinuityEntry,
  selectActiveGoals,
  selectRelatedEntries,
  selectResurfaceEntries,
  selectRingingReminders,
  selectTodayTasks,
  selectUpcomingReminders,
} from './dashboard-filters';

const NOW = new Date('2026-07-14T12:00:00.000Z');
const TODAY = '2026-07-14';
const dayOf = (instant: string): string => instant.slice(0, 10);

const task = (overrides: Partial<TaskSummary>): TaskSummary => ({
  id: 't1',
  title: 'Task',
  done: false,
  dueDates: [],
  reminder: { enabled: false },
  updatedAt: '2026-07-01T00:00:00.000Z',
  tags: [],
  folder: '',
  position: '0',
  ...overrides,
});

const goal = (overrides: Partial<GoalSummary>): GoalSummary => ({
  id: 'g1',
  title: 'Goal',
  deadline: null,
  completed: false,
  priority: 'med',
  progress: 0,
  reminder: { enabled: false, notifyOnDormant: false },
  lastProgressAt: '2026-07-01T00:00:00.000Z',
  updatedAt: '2026-07-01T00:00:00.000Z',
  tags: [],
  folder: '',
  position: '0',
  steps: [],
  stepsTotal: 0,
  stepsDone: 0,
  ...overrides,
});

const reminder = (overrides: Partial<ReminderSummary>): ReminderSummary => ({
  id: 'r1',
  title: 'Reminder',
  dueAt: '2026-07-14T09:00:00.000Z',
  nextPingAt: '2026-07-14T09:00:00.000Z',
  done: false,
  paused: false,
  recurrence: null,
  sourceKind: null,
  sourceId: null,
  tags: [],
  note: '',
  updatedAt: '2026-07-01T00:00:00.000Z',
  ...overrides,
});

const note = (overrides: Partial<NoteSummary>): NoteSummary => ({
  id: 'n1',
  title: 'Note',
  updatedAt: '2026-07-01T00:00:00.000Z',
  tags: [],
  folder: '',
  position: '0',
  preview: '',
  scheduledFor: null,
  ...overrides,
});

const writing = (overrides: Partial<WritingSummary>): WritingSummary => ({
  id: 'w1',
  title: 'Writing',
  deadline: null,
  reminder: { enabled: false },
  updatedAt: '2026-07-01T00:00:00.000Z',
  tags: [],
  folder: '',
  position: '0',
  preview: '',
  wordCount: 0,
  ...overrides,
});

const list = (overrides: Partial<ListSummary>): ListSummary => ({
  id: 'l1',
  title: 'List',
  updatedAt: '2026-07-01T00:00:00.000Z',
  tags: [],
  folder: '',
  position: '0',
  previewItems: [],
  itemCount: 0,
  ...overrides,
});

const bookChapter = (overrides: Partial<BookChapterEntry>): BookChapterEntry => ({
  id: 'c1',
  bookId: 'b1',
  title: 'Chapter',
  updatedAt: '2026-07-01T00:00:00.000Z',
  preview: '',
  tags: [],
  ...overrides,
});

describe('selectTodayTasks', () => {
  it('includes due-today and overdue, excludes future', () => {
    const today = task({ id: 'today', dueDates: ['2026-07-14'] });
    const overdue = task({ id: 'overdue', dueDates: ['2026-07-10'] });
    const tomorrow = task({ id: 'tomorrow', dueDates: ['2026-07-15'] });
    const result = selectTodayTasks([today, overdue, tomorrow], TODAY, dayOf);
    expect(result.map((t) => t.id)).toEqual(['overdue', 'today']);
  });

  it('keeps last what was finished today, and drops what was finished before', () => {
    const doneToday = task({ id: 'done', dueDates: ['2026-07-14'], done: true });
    const lateDoneToday = task({
      id: 'late',
      dueDates: ['2026-07-10'],
      done: true,
      updatedAt: '2026-07-14T09:00:00.000Z',
    });
    const doneBefore = task({ id: 'old', dueDates: ['2026-07-10'], done: true });
    const pending = task({ id: 'pending', dueDates: ['2026-07-14'] });
    const result = selectTodayTasks([doneToday, lateDoneToday, doneBefore, pending], TODAY, dayOf);
    expect(result.map((t) => t.id)).toEqual(['pending', 'late', 'done']);
  });

  it('sorts by earliest due date', () => {
    const a = task({ id: 'a', title: 'A', dueDates: ['2026-07-12'] });
    const b = task({ id: 'b', title: 'B', dueDates: ['2026-07-10'] });
    const result = selectTodayTasks([a, b], TODAY, dayOf);
    expect(result.map((t) => t.id)).toEqual(['b', 'a']);
  });
});

describe('selectActiveGoals', () => {
  it('excludes completed goals', () => {
    const active = goal({ id: 'active', completed: false });
    const done = goal({ id: 'done', completed: true });
    const result = selectActiveGoals([active, done], TODAY);
    expect(result.map((g) => g.id)).toEqual(['active']);
  });

  it('sorts overdue before future deadlines, nulls last', () => {
    const overdue = goal({ id: 'overdue', deadline: '2026-07-01' });
    const soon = goal({ id: 'soon', deadline: '2026-07-20' });
    const noDeadline = goal({ id: 'none', deadline: null });
    const result = selectActiveGoals([soon, noDeadline, overdue], TODAY);
    expect(result.map((g) => g.id)).toEqual(['overdue', 'soon', 'none']);
  });

  it('uses priority as a tiebreak for equal deadlines', () => {
    const low = goal({ id: 'low', deadline: '2026-07-20', priority: 'low' });
    const high = goal({ id: 'high', deadline: '2026-07-20', priority: 'high' });
    const result = selectActiveGoals([low, high], TODAY);
    expect(result.map((g) => g.id)).toEqual(['high', 'low']);
  });
});

describe('selectUpcomingReminders and selectRingingReminders', () => {
  const now = '2026-07-14T12:00';
  const soon = reminder({ id: 'soon', dueAt: '2026-07-14T14:00' });
  const later = reminder({ id: 'later', dueAt: '2026-07-15T08:00' });
  const rang = reminder({ id: 'rang', dueAt: '2026-07-14T10:00' });
  const isDone = reminder({ id: 'done', dueAt: '2026-07-14T10:00', done: true });
  const paused = reminder({ id: 'paused', dueAt: '2026-07-14T14:00', paused: true });
  const all = [later, isDone, paused, rang, soon];

  it('lists what is still ahead, soonest first', () => {
    expect(selectUpcomingReminders(all, now).map((r) => r.id)).toEqual(['soon', 'later']);
  });

  it('lists what rang without an answer', () => {
    expect(selectRingingReminders(all, now).map((r) => r.id)).toEqual(['rang']);
  });
});

describe('latestChapterPerBook', () => {
  it('returns one row per book with its last edited chapter and its number', () => {
    const book = { id: 'b1', title: 'Cuaderno' } as BookSummary;
    const empty = { id: 'b2', title: 'Vacío' } as BookSummary;
    const chapters = [
      bookChapter({ id: 'c1', updatedAt: '2026-07-01T00:00:00.000Z' }),
      bookChapter({ id: 'c2', updatedAt: '2026-07-03T00:00:00.000Z' }),
      bookChapter({ id: 'c3', updatedAt: '2026-07-02T00:00:00.000Z' }),
    ];
    expect(latestChapterPerBook([book, empty], chapters)).toEqual([
      expect.objectContaining({ id: 'c2', bookTitle: 'Cuaderno', chapterNumber: 2 }),
    ]);
  });
});

describe('mergeRecentEntries', () => {
  it('merges notes and writings sorted by updatedAt desc, tagged by kind', () => {
    const n = note({ id: 'n1', updatedAt: '2026-07-10T00:00:00.000Z' });
    const w = writing({ id: 'w1', updatedAt: '2026-07-12T00:00:00.000Z' });
    const result = mergeRecentEntries([n], [w]);
    expect(result).toEqual([
      expect.objectContaining({ id: 'w1', kind: 'writing' }),
      expect.objectContaining({ id: 'n1', kind: 'note' }),
    ]);
  });

  it('caps the result at the recent limit', () => {
    const notes = Array.from({ length: 12 }, (_, i) =>
      note({ id: `n${i}`, updatedAt: `2026-07-${String(i + 1).padStart(2, '0')}T00:00:00.000Z` }),
    );
    const result = mergeRecentEntries(notes, []);
    expect(result).toHaveLength(8);
  });
});

describe('mergeResurfacePool', () => {
  it('merges notes, writings and lists uncapped and unsorted, tagged by kind', () => {
    const n = note({ id: 'n1' });
    const w = writing({ id: 'w1' });
    const l = list({ id: 'l1', previewItems: ['comprar leche', 'llamar a mamá'] });
    const result = mergeResurfacePool([n], [w], [l]);
    expect(result).toEqual([
      expect.objectContaining({ id: 'n1', kind: 'note' }),
      expect.objectContaining({ id: 'w1', kind: 'writing' }),
      expect.objectContaining({ id: 'l1', kind: 'list', preview: 'comprar leche · llamar a mamá' }),
    ]);
  });

  it('includes book chapters, inheriting tags from the parent book', () => {
    const c = bookChapter({ id: 'c1', bookId: 'b1', tags: ['tag-1'] });
    const result = mergeResurfacePool([], [], [], [c]);
    expect(result).toEqual([
      expect.objectContaining({
        id: 'c1',
        kind: 'book-chapter',
        bookId: 'b1',
        tags: ['tag-1'],
      }),
    ]);
  });

  it('defaults to no book chapters when the 4th arg is omitted', () => {
    expect(mergeResurfacePool([], [], [])).toEqual([]);
  });
});

describe('resolveContinuityEntry', () => {
  it('returns null when there is no previous route', () => {
    expect(
      resolveContinuityEntry(null, mergeResurfacePool([note({ id: 'n1' })], [], [])),
    ).toBeNull();
  });

  it('resolves the entity by the trailing id of the previous route', () => {
    const p = mergeResurfacePool([note({ id: 'n1' })], [], []);
    // why: extractEntityId only strips a slug prefix off a real UUID suffix
    //      (see core/routing/entity-slug.ts) — with a plain test id like
    //      'n1' the bare segment (no slug) is the realistic shape to test.
    const result = resolveContinuityEntry('/notes/n1', p);
    expect(result?.id).toBe('n1');
  });

  it('returns null when the previous route id is not in the pool', () => {
    const p = mergeResurfacePool([note({ id: 'n1' })], [], []);
    expect(resolveContinuityEntry('/tasks/t9', p)).toBeNull();
  });
});

describe('selectRelatedEntries', () => {
  const hit = (overrides: Partial<SearchHit>): SearchHit => ({
    id: 'n1',
    kind: 'note',
    title: '',
    snippet: { pre: '', match: '', post: '' },
    score: 1,
    tagIds: [],
    ...overrides,
  });

  it('excludes the query entity itself and caps at count', () => {
    const pool = mergeResurfacePool(
      [note({ id: 'self' }), note({ id: 'n1' }), note({ id: 'n2' }), note({ id: 'n3' })],
      [],
      [],
    );
    const hits = [hit({ id: 'self' }), hit({ id: 'n1' }), hit({ id: 'n2' }), hit({ id: 'n3' })];
    const result = selectRelatedEntries(pool, hits, 'self', 2);
    expect(result.map((e) => e.id)).toEqual(['n1', 'n2']);
  });

  it('skips hits that are not in the pool', () => {
    const pool = mergeResurfacePool([note({ id: 'n1' })], [], []);
    const hits = [hit({ id: 'ghost' }), hit({ id: 'n1' })];
    const result = selectRelatedEntries(pool, hits, 'self', 5);
    expect(result.map((e) => e.id)).toEqual(['n1']);
  });
});

describe('selectResurfaceEntries', () => {
  const NOW_MS = NOW.getTime();
  const daysAgoIso = (days: number): string => new Date(NOW_MS - days * 86400000).toISOString();

  it('excludes entries updated within the stale threshold', () => {
    const fresh = note({ id: 'fresh', updatedAt: daysAgoIso(2) });
    const stale = note({ id: 'stale', updatedAt: daysAgoIso(30) });
    const pool = mergeResurfacePool([fresh, stale], [], []);
    const result = selectResurfaceEntries(pool, new Set(), NOW);
    expect(result.map((e) => e.id)).toEqual(['stale']);
  });

  it('never repeats an id within a single pick', () => {
    const pool = mergeResurfacePool(
      Array.from({ length: 5 }, (_, i) => note({ id: `n${i}`, updatedAt: daysAgoIso(20 + i) })),
      [],
      [],
    );
    const result = selectResurfaceEntries(pool, new Set(), NOW, () => 0.999);
    expect(new Set(result.map((e) => e.id)).size).toBe(result.length);
  });

  it('falls back to the full stale pool once exclusions exhaust it', () => {
    const a = note({ id: 'a', updatedAt: daysAgoIso(20) });
    const b = note({ id: 'b', updatedAt: daysAgoIso(21) });
    const pool = mergeResurfacePool([a, b], [], []);
    const result = selectResurfaceEntries(pool, new Set(['a', 'b']), NOW, () => 0);
    expect(result.map((e) => e.id).sort()).toEqual(['a', 'b']);
  });

  it('weights the pick towards older entries', () => {
    const veryOld = note({ id: 'old', updatedAt: daysAgoIso(200) });
    const barelyStale = note({ id: 'young', updatedAt: daysAgoIso(15) });
    const pool = mergeResurfacePool([veryOld, barelyStale], [], []);
    // why: random() picks the second candidate only if its cumulative
    //      weight share is reached — with `old` so much heavier, a roll
    //      just past its own weight share still lands on it, not `young`.
    const result = selectResurfaceEntries(pool, new Set(), NOW, () => 0.5);
    expect(result[0]?.id).toBe('old');
  });
});
