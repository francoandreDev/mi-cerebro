import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';

import { DashboardService } from '@core/dashboard/dashboard.service';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { ReminderActionsService } from '@core/reminders/reminder-actions.service';
import { ReminderSchedulerService } from '@core/reminders/reminder-scheduler.service';
import { reminderDistance } from '@core/reminders/reminder-text';
import { entitySlugSegment } from '@core/routing/entity-slug';
import { IconComponent } from '@shared/icon/icon.component';
import type { IconName } from '@shared/icon/icons.data';

const SOURCE: Record<string, { icon: IconName; kind: TranslationKey; route: string }> = {
  goal: { icon: 'target', kind: 'reminders.toast.goalTitle', route: '/goals' },
  'goal-dormant': { icon: 'moon', kind: 'reminders.toast.goalDormantTitle', route: '/goals' },
  task: { icon: 'check-square', kind: 'reminders.toast.taskTitle', route: '/tasks' },
  writing: { icon: 'pen-nib', kind: 'reminders.toast.writingTitle', route: '/writings' },
};

// why: the same notice opens every page (reminder-toast) and, on phones, sits under
//      the title of Hoy. The host decides the position; this only draws and answers.
@Component({
  selector: 'mc-reminder-notice',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    @if (notice(); as n) {
      <div role="status" class="notice">
        <mc-icon class="icon" [name]="n.icon" />
        <button type="button" class="body" (click)="open()">
          <span class="title">{{ n.title }}</span>
          <span class="detail">{{ n.detail }}</span>
        </button>
        @if (n.sourced) {
          <button type="button" class="mc-btn" (click)="answer('skip')">
            {{ i18n.t('reminders.toast.snooze') }}
          </button>
        } @else {
          <button type="button" class="mc-btn" (click)="answer('done')">
            {{ i18n.t('today.notice.done') }}
          </button>
        }
        @if (closable()) {
          <button
            type="button"
            class="mc-btn mc-btn--quiet mc-btn--icon close"
            [attr.aria-label]="i18n.t('common.close')"
            (click)="scheduler.dismiss()"
          >
            <mc-icon name="x" />
          </button>
        }
      </div>
    }
  `,
  styleUrl: './reminder-notice.container.css',
})
export class ReminderNoticeContainer {
  /** With nothing sounding right now, show the last reminder that rang unanswered. */
  readonly includeMissed = input(false);

  protected readonly scheduler = inject(ReminderSchedulerService);
  protected readonly i18n = inject(I18nService);
  private readonly actions = inject(ReminderActionsService);
  private readonly dashboard = inject(DashboardService);
  private readonly errors = inject(ErrorService);
  private readonly workspace = inject(WorkspaceService);
  private readonly router = inject(Router);

  private readonly reminder = computed(
    () => this.scheduler.active() ?? (this.includeMissed() ? this.missed() : null),
  );
  private readonly missed = computed(
    () => this.dashboard.ringingReminders().find((r) => !r.sourceKind) ?? null,
  );
  // why: where missed reminders stay listed, closing one would only bring it back.
  protected readonly closable = computed(
    () =>
      this.scheduler.active() !== null &&
      !(this.includeMissed() && this.missed()?.id === this.reminder()?.id),
  );

  protected readonly notice = computed(() => {
    const r = this.reminder();
    if (!r) return null;
    this.dashboard.now();
    const source = r.sourceKind ? SOURCE[r.sourceKind] : undefined;
    const distance = reminderDistance(r.dueAt, new Date(), (k, p) => this.i18n.t(k, p));
    return {
      title: r.title || this.i18n.t('reminders.untitled'),
      icon: source?.icon ?? ('bell' as IconName),
      detail: source ? `${this.i18n.t(source.kind)} · ${distance}` : distance,
      // why: these follow the date of their goal, task or writing; they can only be
      //      skipped here, and are finished where they come from.
      sourced: source !== undefined,
    };
  });

  protected open(): void {
    const r = this.reminder();
    if (!r) return;
    const source = r.sourceKind ? SOURCE[r.sourceKind] : undefined;
    const target =
      source && r.sourceId
        ? [source.route, entitySlugSegment(r.title, r.sourceId)]
        : ['/reminders'];
    void this.router.navigate(target);
    this.scheduler.dismiss();
  }

  protected async answer(how: 'done' | 'skip'): Promise<void> {
    const r = this.reminder();
    if (!r) return;
    try {
      if (how === 'done') await this.actions.complete(r.id);
      else await this.actions.snooze(r.id, 'skip');
    } catch (e) {
      this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
    }
  }
}
