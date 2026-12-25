import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import {
  ALL_CALENDAR_KINDS,
  eventRoute,
  type CalendarEvent,
  type CalendarEventKind,
  type CalendarFilters,
} from '@core/calendar/calendar-event.types';
import { CalendarEventsService } from '@core/calendar/calendar-events.service';
import { DashboardService } from '@core/dashboard/dashboard.service';
import { keepClock } from '@core/dashboard/keep-clock';
import { wallClock } from '@core/dashboard/local-day';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import { DatedCaptureService, type CaptureDraft } from '@core/intents/dated-capture.service';
import { TagsService } from '@core/tags/tags.service';
import { PageHeaderComponent } from '@shared/ui/page-header.component';
import { SegmentedComponent } from '@shared/ui/segmented.component';

import { CalendarFiltersComponent } from '../components/calendar-filters.component';
import { DayCreateFormComponent } from '../components/day-create-form.component';
import { CalendarDayPanelComponent } from '../components/day-panel.component';
import { CalendarLeatherBookComponent } from '../components/leather-book.component';
import {
  CalendarMonthGridComponent,
  type TaskRescheduled,
} from '../components/month-grid.component';
import { CalendarYearGridComponent } from '../components/year-grid.component';
import {
  MONTH_NAMES_ES,
  addDays,
  addMonths,
  formatIsoDay,
  parseIsoDay,
  startOfWeek,
} from '../utils/calendar-dates';
import { groupEventsByDay, type DayEvent } from '../utils/day-events';
import { registerCalendarWeekTutorial } from './calendar-week.tutorial';
import { registerCalendarTutorial } from './calendar.tutorial';

type ViewMode = 'month' | 'year' | 'week';

interface Location {
  readonly view?: ViewMode;
  readonly cursor?: string;
  readonly day?: string | null;
}

const NO_FILTERS: CalendarFilters = {
  kinds: new Set(ALL_CALENDAR_KINDS),
  tagIds: new Set(),
  query: '',
};

@Component({
  selector: 'mc-calendar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CalendarDayPanelComponent,
    CalendarFiltersComponent,
    CalendarLeatherBookComponent,
    CalendarMonthGridComponent,
    CalendarYearGridComponent,
    DayCreateFormComponent,
    NgTemplateOutlet,
    PageHeaderComponent,
    SegmentedComponent,
  ],
  templateUrl: './calendar.container.html',
  styleUrl: './calendar.container.css',
})
export class CalendarContainer {
  protected readonly i18n = inject(I18nService);
  protected readonly tags = inject(TagsService).tags;
  private readonly events = inject(CalendarEventsService);
  private readonly dashboard = inject(DashboardService);
  private readonly capture = inject(DatedCaptureService);
  private readonly workspace = inject(WorkspaceService);
  private readonly errors = inject(ErrorService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly views = [
    { value: 'week', label: this.i18n.t('calendar.view.week') },
    { value: 'month', label: this.i18n.t('calendar.view.month') },
    { value: 'year', label: this.i18n.t('calendar.view.year') },
  ];

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  protected readonly today = computed(() => wallClock(this.dashboard.now()).slice(0, 10));

  protected readonly view = computed<ViewMode>(() => {
    const view = this.params().get('view');
    return view === 'year' || view === 'week' ? view : 'month';
  });

  protected readonly cursor = computed(() => {
    const raw = this.params().get('cursor') ?? this.params().get('day') ?? this.today();
    const date = parseIsoDay(raw) ?? new Date();
    return { year: date.getFullYear(), month: date.getMonth() };
  });

  // why: the panel always shows some day; before the person picks one it is today, or the
  //      first day of the month being looked at.
  protected readonly selectedDay = computed(() => {
    const picked = this.params().get('day');
    if (picked && parseIsoDay(picked)) return picked;
    const first = isoFirst(this.cursor().year, this.cursor().month);
    if (this.view() === 'week' || this.today().startsWith(first.slice(0, 7))) return this.today();
    return first;
  });

  protected readonly weekStart = computed(() => startOfWeek(this.selectedDay()));

  protected readonly heading = computed(() => {
    const { year, month } = this.cursor();
    if (this.view() === 'year') return `${year}`;
    if (this.view() === 'month') return `${MONTH_NAMES_ES[month]} ${year}`;
    const monday = parseIsoDay(this.weekStart()) ?? new Date();
    return `${MONTH_NAMES_ES[monday.getMonth()]} ${monday.getFullYear()}`;
  });

  protected readonly filtersOpen = signal(false);
  protected readonly filters = signal(NO_FILTERS);
  protected readonly activeFilters = computed(() => {
    const { kinds, tagIds, query } = this.filters();
    return Number(kinds.size < ALL_CALENDAR_KINDS.length) + tagIds.size + Number(query !== '');
  });
  protected readonly visible = computed(() =>
    this.events.filter(this.events.events(), this.filters()),
  );
  protected readonly eventsByDay = computed(() => groupEventsByDay(this.visible(), this.today()));
  protected readonly dayEvents = computed(() => this.eventsByDay().get(this.selectedDay()) ?? []);

  /** Kind being created, or null while the form is closed. */
  protected readonly creating = signal<CalendarEventKind | null>(null);
  protected readonly saving = signal(false);

  constructor() {
    keepClock();
    registerCalendarTutorial();
    registerCalendarWeekTutorial();
  }

  protected setView(view: string): void {
    this.goTo({ view: view as ViewMode, day: this.selectedDay(), cursor: this.selectedDay() });
  }

  protected step(delta: 1 | -1): void {
    if (this.view() === 'week') {
      const day = addDays(this.selectedDay(), 7 * delta);
      this.goTo({ cursor: day, day });
      return;
    }
    const months = this.view() === 'year' ? 12 : 1;
    const { year, month } = addMonths(this.cursor().year, this.cursor().month, delta * months);
    this.goTo({ cursor: isoFirst(year, month), day: null });
  }

  protected goToToday(): void {
    this.goTo({ cursor: this.today(), day: this.today() });
  }

  protected pickDay(iso: string): void {
    // why: tapping a grey day of the next month selects it without moving the grid from
    //      under the pointer.
    this.goTo({ day: iso, cursor: isoFirst(this.cursor().year, this.cursor().month) });
  }

  protected jumpTo(day: string): void {
    this.goTo({ view: this.view() === 'week' ? 'week' : 'month', cursor: day, day });
  }

  protected openMonth(month: number): void {
    this.goTo({ view: 'month', cursor: isoFirst(this.cursor().year, month), day: null });
  }

  protected openEvent(event: CalendarEvent): void {
    void this.router.navigate([...eventRoute(event)]);
  }

  protected clearFilters(): void {
    this.filters.set(NO_FILTERS);
  }

  protected setDone(event: DayEvent, done: boolean): Promise<void> {
    return this.guard(() => this.dashboard.setTaskDone(event.entityId, done));
  }

  protected reschedule({ taskId, fromIso, toIso }: TaskRescheduled): Promise<void> {
    return this.guard(() => this.events.rescheduleTask(taskId, fromIso, toIso));
  }

  protected async create(draft: CaptureDraft): Promise<void> {
    this.saving.set(true);
    await this.guard(async () => {
      await this.capture.create(draft);
      this.creating.set(null);
    });
    this.saving.set(false);
  }

  private async guard(run: () => Promise<unknown>): Promise<void> {
    try {
      await this.workspace.ensureWritable();
      await run();
    } catch (e) {
      this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
    }
  }

  private goTo(location: Location): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: location,
      queryParamsHandling: 'merge',
    });
  }
}

const isoFirst = (year: number, month: number): string => formatIsoDay(new Date(year, month, 1));
