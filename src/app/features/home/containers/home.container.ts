import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { DashboardService } from '@core/dashboard/dashboard.service';
import {
  dashboardEntryRoute,
  type DashboardGoalItem,
  type DashboardRecentEntry,
  type DashboardTaskItem,
} from '@core/dashboard/dashboard.types';
import { keepClock } from '@core/dashboard/keep-clock';
import { DEVICE_TIMEZONE, localDay } from '@core/dashboard/local-day';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import {
  DatedCaptureService,
  type CaptureDraft,
  type CapturedItem,
} from '@core/intents/dated-capture.service';
import { OnboardingChecklistService } from '@core/onboarding/onboarding-checklist.service';
import type { OnboardingStep } from '@core/onboarding/onboarding.types';
import type { Translate } from '@core/reminders/reminder-text';
import { entitySlugSegment } from '@core/routing/entity-slug';
import { SettingsService } from '@core/settings/settings.service';
import { TagsService } from '@core/tags/tags.service';
import { ReminderNoticeContainer } from '@shared/ui/reminder-notice.container';
import { shortDate } from '@shared/utils/short-date';

import { ActiveGoalsComponent } from '../components/active-goals.component';
import { CaptureFieldComponent } from '../components/capture-field.component';
import { OnboardingChecklistComponent } from '../components/onboarding-checklist.component';
import { RecentEntriesComponent } from '../components/recent-entries.component';
import { ResurfaceComponent } from '../components/resurface.component';
import { TodayTasksComponent } from '../components/today-tasks.component';
import { UpcomingRemindersComponent } from '../components/upcoming-reminders.component';
import { todaySummary } from '../utils/today-summary';
import { registerTodayTutorial } from './today.tutorial';

@Component({
  selector: 'mc-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ActiveGoalsComponent,
    CaptureFieldComponent,
    OnboardingChecklistComponent,
    RecentEntriesComponent,
    ReminderNoticeContainer,
    ResurfaceComponent,
    RouterLink,
    TodayTasksComponent,
    UpcomingRemindersComponent,
  ],
  templateUrl: './home.container.html',
  styleUrl: './home.container.css',
})
export class HomeContainer {
  protected readonly i18n = inject(I18nService);
  protected readonly dashboard = inject(DashboardService);
  protected readonly onboarding = inject(OnboardingChecklistService);
  protected readonly tags = inject(TagsService).tags;
  private readonly settings = inject(SettingsService);
  private readonly captureService = inject(DatedCaptureService);
  private readonly errors = inject(ErrorService);
  private readonly workspace = inject(WorkspaceService);
  private readonly router = inject(Router);

  private readonly t: Translate = (key, params) => this.i18n.t(key, params);

  protected readonly heading = computed(() =>
    shortDate(this.dashboard.now(), 'long', this.dashboard.now(), this.settings.timezone()),
  );
  protected readonly summary = computed(() =>
    todaySummary(
      this.dashboard.todayTasks(),
      this.dashboard.upcomingReminders()[0],
      this.dashboard.now(),
      this.t,
    ),
  );

  protected readonly capturing = signal(false);
  private readonly captured = signal<CapturedItem | null>(null);
  protected readonly confirmation = computed(() => {
    const item = this.captured();
    if (!item) return null;
    return { text: this.confirmationText(item), route: [...item.route] };
  });

  constructor() {
    registerTodayTutorial();
    keepClock();
    this.dashboard.loadChapters().catch((e: unknown) => this.report(e));
  }

  protected async onCapture(draft: CaptureDraft, field: CaptureFieldComponent): Promise<void> {
    this.capturing.set(true);
    try {
      // why: a task written on Hoy without a date is for today; without one it would
      //      disappear from the very page where it was just written.
      const day =
        draft.day ??
        (draft.kind === 'task' ? localDay(this.dashboard.now(), this.settings.timezone()) : null);
      this.captured.set(await this.captureService.create({ ...draft, day }));
      field.clear();
      this.dashboard.tick();
    } catch (e) {
      this.report(e);
    } finally {
      this.capturing.set(false);
      // why: the field is still disabled until this change is rendered.
      setTimeout(() => field.focus());
    }
  }

  protected async setDone(task: DashboardTaskItem, done: boolean): Promise<void> {
    try {
      await this.workspace.ensureWritable();
      await this.dashboard.setTaskDone(task.id, done);
    } catch (e) {
      this.report(e);
    }
  }

  protected openTask(task: DashboardTaskItem): void {
    void this.router.navigate(['/tasks', entitySlugSegment(task.title, task.id)]);
  }

  protected openGoal(goal: DashboardGoalItem): void {
    void this.router.navigate(['/goals', entitySlugSegment(goal.title, goal.id)]);
  }

  protected openEntry(entry: DashboardRecentEntry): void {
    void this.router.navigate(dashboardEntryRoute(entry));
  }

  protected openReminders(): void {
    void this.router.navigate(['/reminders']);
  }

  protected openStep(step: OnboardingStep): void {
    void this.router.navigateByUrl(step.route);
  }

  private confirmationText({ kind, title, day, time }: CapturedItem): string {
    if (kind === 'note' || day === null) return this.i18n.t('today.capture.saved.note', { title });
    const name = shortDate(day, 'day', new Date(), DEVICE_TIMEZONE).toLowerCase();
    if (kind === 'task') return this.i18n.t('today.capture.saved.task', { when: name, title });
    const when = time ? `${name}, ${time}` : name;
    return this.i18n.t('today.capture.saved.reminder', { when, title });
  }

  private report(e: unknown): void {
    this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
  }
}
