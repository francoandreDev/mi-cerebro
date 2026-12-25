import { Injectable, computed, inject, signal } from '@angular/core';

import { ContinuityService } from '@core/continuity/continuity.service';
import { SearchIndexService } from '@core/search/search-index.service';
import { SettingsService } from '@core/settings/settings.service';
import { BooksService } from '@features/books/services/books.service';
import { isGoalDormant } from '@features/goals/models/goal.types';
import { GoalsService } from '@features/goals/services/goals.service';
import { LIST_KIND } from '@features/lists/models/list.types';
import { ListsService } from '@features/lists/services/lists.service';
import { NOTE_KIND } from '@features/notes/models/note.types';
import { NotesService } from '@features/notes/services/notes.service';
import { RemindersService } from '@features/reminders/services/reminders.service';
import { TasksService } from '@features/tasks/services/tasks.service';
import { WRITING_KIND } from '@features/writings/models/writing.types';
import { WritingsService } from '@features/writings/services/writings.service';

import {
  earliestDue,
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
  DASHBOARD_RESURFACE_LIMIT,
  DASHBOARD_RESURFACE_STALE_DAYS,
} from './dashboard-filters';
import { loadResurfaceExcluded, saveResurfaceExcluded } from './dashboard-resurface-storage';
import { localDay, wallClock } from './local-day';
import type {
  DashboardGoalItem,
  DashboardRecentEntry,
  DashboardReminderItem,
  DashboardResurfaceMode,
  DashboardTaskItem,
} from './dashboard.types';

const RELATED_CANDIDATE_KINDS = [NOTE_KIND, WRITING_KIND, LIST_KIND];

// why: lives in core/ instead of features/home to expose a read-only
//      aggregation of several features' summaries without making home
//      import a sibling feature (§4.2 regla 10). Mirrors CalendarEventsService.
//      Its lists consume the DashboardXItem view types (dashboard.types.ts),
//      never the raw feature summaries, so features/home/** stays
//      clear of the no-restricted-imports rule 10 lint gate.
@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly tasks = inject(TasksService);
  private readonly goals = inject(GoalsService);
  private readonly reminders = inject(RemindersService);
  private readonly notes = inject(NotesService);
  private readonly writings = inject(WritingsService);
  private readonly lists = inject(ListsService);
  private readonly books = inject(BooksService);
  private readonly settings = inject(SettingsService);
  private readonly search = inject(SearchIndexService);
  private readonly continuity = inject(ContinuityService);

  // why: persisted in localStorage (dashboard-resurface-storage.ts), keyed
  //      by entity id -> the ms timestamp it was first excluded, so a TTL
  //      re-check on load doesn't reset entries that survived a previous
  //      session. Map, not Set, so re-saving on every shuffle/dismiss keeps
  //      each entry's original timestamp instead of bumping it to "now".
  private readonly resurfaceExcluded = signal<ReadonlyMap<string, number>>(
    loadResurfaceExcluded(Date.now(), DASHBOARD_RESURFACE_STALE_DAYS),
  );
  private readonly resurfaceModeSignal = signal<DashboardResurfaceMode>('random');
  readonly resurfaceMode = this.resurfaceModeSignal.asReadonly();

  // why: dates and "hace 5 min" depend on the clock, not only on the data; without a
  //      signal, Hoy left open overnight would keep yesterday's list.
  private readonly nowSignal = signal(new Date());
  readonly now = this.nowSignal.asReadonly();
  private readonly today = computed(() => localDay(this.now(), this.settings.timezone()));

  readonly todayTasks = computed<readonly DashboardTaskItem[]>(() => {
    const today = this.today();
    const timezone = this.settings.timezone();
    return selectTodayTasks(this.tasks.summaries(), today, (at) =>
      localDay(new Date(at), timezone),
    ).map((t) => {
      const dueDate = earliestDue(t);
      return {
        id: t.id,
        title: t.title,
        done: t.done,
        dueDate,
        overdue: !t.done && dueDate !== null && dueDate < today,
        tags: t.tags,
      };
    });
  });

  readonly activeGoals = computed<readonly DashboardGoalItem[]>(() => {
    const thresholdDays = this.settings.state().goals.dormantThresholdDays;
    const now = this.now().getTime();
    return selectActiveGoals(this.goals.summaries(), this.today()).map((g) => ({
      id: g.id,
      title: g.title,
      progress: g.stepsTotal > 0 ? (100 * g.stepsDone) / g.stepsTotal : g.progress,
      nextStep: g.steps.find((s) => !s.done)?.title ?? null,
      hasSteps: g.stepsTotal > 0,
      dormant: isGoalDormant(g.completed, g.lastProgressAt, thresholdDays, now),
    }));
  });

  readonly upcomingReminders = computed<readonly DashboardReminderItem[]>(() =>
    selectUpcomingReminders(this.reminders.summaries(), wallClock(this.now())).map((r) => ({
      id: r.id,
      title: r.title,
      dueAt: r.dueAt,
    })),
  );

  readonly ringingReminders = computed(() =>
    selectRingingReminders(this.reminders.summaries(), wallClock(this.now())),
  );

  readonly recentEntries = computed(() =>
    mergeRecentEntries(
      this.notes.summaries(),
      this.writings.summaries(),
      this.lists.summaries(),
      latestChapterPerBook(this.books.summaries(), this.books.chaptersIndex()),
    ),
  );

  /** Nothing written anywhere yet: Hoy leads with the first steps instead of empty lists. */
  readonly isEmpty = computed(
    () =>
      this.recentEntries().length === 0 &&
      this.tasks.summaries().length === 0 &&
      this.goals.summaries().length === 0 &&
      this.reminders.summaries().length === 0 &&
      this.books.summaries().length === 0,
  );

  tick(): void {
    this.nowSignal.set(new Date());
  }

  async setTaskDone(id: string, done: boolean): Promise<void> {
    const task = await this.tasks.read(id);
    await this.tasks.save({ ...task, done });
  }

  private readonly resurfacePool = computed<readonly DashboardRecentEntry[]>(() =>
    mergeResurfacePool(
      this.notes.summaries(),
      this.writings.summaries(),
      this.lists.summaries(),
      this.books.chaptersIndex(),
    ),
  );

  // why: the entity the user was on right before Hoy, resolved
  //      against the same pool "related" mode searches over — null (no
  //      context) is what makes the widget hide the toggle instead of
  //      showing a mode that would just silently do nothing.
  private readonly continuityEntry = computed(() =>
    resolveContinuityEntry(this.continuity.getPreviousRoute(), this.resurfacePool()),
  );
  readonly resurfaceRelatedAvailable = computed(() => this.continuityEntry() !== null);

  readonly resurfaceEntries = computed<readonly DashboardRecentEntry[]>(() => {
    const pool = this.resurfacePool();
    if (this.resurfaceModeSignal() === 'related') {
      const ctx = this.continuityEntry();
      if (ctx) {
        const hits = this.search.query({
          text: `${ctx.title} ${ctx.preview}`,
          kinds: RELATED_CANDIDATE_KINDS,
          limit: DASHBOARD_RESURFACE_LIMIT + 1,
          // why: OR, not the default AND — a whole-paragraph query needs any
          //      shared word to count, not all of them (see SearchQuery).
          combineWith: 'OR',
        });
        return selectRelatedEntries(pool, hits, ctx.id, DASHBOARD_RESURFACE_LIMIT);
      }
    }
    return selectResurfaceEntries(pool, new Set(this.resurfaceExcluded().keys()), new Date());
  });

  setResurfaceMode(mode: DashboardResurfaceMode): void {
    this.resurfaceModeSignal.set(mode);
  }

  private chaptersStamp = '';

  // why: called on every visit to Hoy. The chapter index is not live (BooksService loads
  //      it once), so it is rebuilt only when some book was saved since the last visit —
  //      walking every chapter file each time would be wasted work. The promise goes back
  //      to the caller, which reports a rejection through ErrorService.
  async loadChapters(): Promise<void> {
    const first = this.chaptersStamp === '';
    await this.books.ensureChaptersIndexLoaded();
    const stamp = this.books.summaries().reduce((m, b) => (b.updatedAt > m ? b.updatedAt : m), '-');
    if (stamp === this.chaptersStamp) return;
    this.chaptersStamp = stamp;
    if (!first) await this.books.refreshChaptersIndex();
  }

  // why: excluye lo mostrado antes de recomputar, para que el próximo pick
  //      no repita salvo que el pool elegible se haya agotado (ver
  //      selectResurfaceEntries). No-op in 'related' mode: those results
  //      come from search relevance, not the exclusion pool.
  reshuffleResurface(): void {
    if (this.resurfaceModeSignal() === 'related') return;
    const shown = this.resurfaceEntries().map((e) => e.id);
    this.excludeIds(shown);
  }

  // why: shared by reshuffle (bulk) and the widget's per-row dismiss button
  //      (single id) — same persisted store, same TTL, no separate
  //      "snooze" concept (see dashboard-evolution.md decision log).
  dismissResurfaceEntry(id: string): void {
    this.excludeIds([id]);
  }

  private excludeIds(ids: readonly string[]): void {
    const now = Date.now();
    const next = new Map(this.resurfaceExcluded());
    for (const id of ids) if (!next.has(id)) next.set(id, now);
    this.resurfaceExcluded.set(next);
    saveResurfaceExcluded(next);
  }
}
