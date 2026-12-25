import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import type { JSONContent } from '@tiptap/core';

import { AutosaveService } from '@core/autosave/autosave.service';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { FolderActionsController } from '@core/folders/folder-actions.controller';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { EntityLockController } from '@core/locks/entity-lock.controller';
import { extractEntityId } from '@core/routing/entity-slug';
import { SettingsService } from '@core/settings/settings.service';
import { TagsService } from '@core/tags/tags.service';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { FolderActionDialogComponent } from '@shared/folder-action-dialog/folder-action-dialog.component';
import { IconComponent } from '@shared/icon/icon.component';
import { LockBannerComponent } from '@shared/lock-banner/lock-banner.component';
import { shortDate } from '@shared/utils/short-date';

import { GoalEditorPaneComponent, type SaveStatus } from '../components/goal-editor-pane.component';
import type { StepsEdit } from '../components/goal-steps.component';
import { goalTone } from '../models/goal-view';
import { registerGoalsConstellationTutorial } from './goals-constellation.tutorial';
import {
  GOAL_KIND,
  clampReminderLeadMinutes,
  isGoalDormant,
  type Goal,
  type GoalPriority,
} from '../models/goal.types';
import { GoalsService } from '../services/goals.service';

@Component({
  selector: 'mc-goals',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ConfirmDialogComponent,
    FolderActionDialogComponent,
    GoalEditorPaneComponent,
    LockBannerComponent,
    IconComponent,
  ],
  templateUrl: './goals.container.html',
  styleUrl: './goals.container.css',
})
export class GoalsContainer {
  readonly id = input<string | undefined>(undefined);

  private readonly goalsService = inject(GoalsService);
  private readonly autosave = inject(AutosaveService);
  private readonly workspace = inject(WorkspaceService);
  private readonly tagsService = inject(TagsService);
  private readonly router = inject(Router);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);
  private readonly settings = inject(SettingsService);

  protected readonly tags = this.tagsService.tags;
  protected readonly active = signal<Goal | null>(null);
  protected readonly status = signal<SaveStatus>('saved');
  protected readonly lock = new EntityLockController(GOAL_KIND, this.active);
  protected readonly confirm = new ConfirmController();
  protected readonly folders = new FolderActionsController(GOAL_KIND);

  protected readonly globalLeadMinutes = computed(
    () => this.settings.state().reminders.leadMinutes,
  );

  protected readonly folder = computed(
    () => this.goalsService.summaries().find((s) => s.id === this.active()?.id)?.folder ?? '',
  );
  protected readonly tone = computed(() => {
    const goal = this.active();
    return goal ? goalTone(goal, new Date()) : 'calm';
  });
  protected readonly left = computed(() => {
    const goal = this.active();
    if (!goal?.deadline || goal.completed) return '';
    return shortDate(goal.deadline, 'left', new Date(), this.settings.timezone());
  });
  protected readonly dormant = computed(() => {
    const goal = this.active();
    if (!goal) return false;
    return isGoalDormant(
      goal.completed,
      goal.lastProgressAt,
      this.settings.state().goals.dormantThresholdDays,
      Date.now(),
    );
  });

  constructor() {
    registerGoalsConstellationTutorial();
    effect(() => {
      const raw = this.id();
      const wanted = raw ? extractEntityId(raw) : undefined;
      const current = this.active();
      if (!wanted) {
        if (current) this.active.set(null);
        return;
      }
      if (current?.id === wanted) return;
      void this.loadGoal(wanted);
    });
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected onTitleChange(title: string): void {
    this.patch((current) => ({ ...current, title }));
  }

  protected onBodyChange(body: JSONContent): void {
    this.patch((current) => ({ ...current, body }));
  }

  protected onCompletedChange(completed: boolean): void {
    this.patch((current) => ({ ...current, completed }));
  }

  protected onDeadlineChange(deadline: string | null): void {
    this.patch((current) => ({ ...current, deadline }));
  }

  protected onDeadlineTimeChange(deadlineTime: string | null): void {
    this.patch((current) => {
      if (deadlineTime === null) {
        const { deadlineTime: _drop, ...rest } = current;
        return rest as Goal;
      }
      return { ...current, deadlineTime };
    });
  }

  protected onReminderLeadMinutesChange(minutes: number | null): void {
    this.patch((current) => {
      if (minutes === null) {
        const { reminderLeadMinutes: _drop, ...rest } = current;
        return rest as Goal;
      }
      return { ...current, reminderLeadMinutes: clampReminderLeadMinutes(minutes) };
    });
  }

  protected onPriorityChange(priority: GoalPriority): void {
    this.patch((current) => ({ ...current, priority }));
  }

  protected onReminderEnabledChange(enabled: boolean): void {
    this.patch((current) => ({ ...current, reminder: { ...current.reminder, enabled } }));
  }

  protected onNotifyOnDormantChange(notifyOnDormant: boolean): void {
    this.patch((current) => ({ ...current, reminder: { ...current.reminder, notifyOnDormant } }));
  }

  protected onStepsEdit(change: StepsEdit): void {
    this.patch((current) => ({ ...current, steps: change(current.steps) }));
  }

  protected async onAddTag(label: string): Promise<void> {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    try {
      await this.workspace.ensureWritable();
      const tag = await this.tagsService.touch(label);
      if (current.tags.includes(tag.id)) return;
      const next = { ...current, tags: [...current.tags, tag.id] };
      this.active.set(next);
      this.scheduleSave(next);
    } catch (e) {
      this.errors.report(this.withReauthIfNeeded(e));
    }
  }

  protected onRemoveTag(id: string): void {
    this.patch((current) => {
      if (!current.tags.includes(id)) return current;
      return { ...current, tags: current.tags.filter((t) => t !== id) };
    });
  }

  protected onMove(id: string): void {
    if (!this.lock.guardWrite()) return;
    this.folders.moveEntity(async (folder) => {
      await this.workspace.ensureWritable();
      await this.autosave.flush(id);
      await this.goalsService.moveToFolder(id, folder);
    });
  }

  protected onDelete(): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    this.confirm.ask(
      {
        title: this.t('goals.confirm.delete.title'),
        message: this.t('goals.deleteConfirm').replace(
          '{title}',
          current.title || this.t('goals.untitledTitle'),
        ),
        confirmLabel: this.t('goals.confirm.delete.confirm'),
        cancelLabel: this.t('goals.confirm.cancel'),
        tone: 'danger',
      },
      async () => {
        try {
          await this.goalsService.deleteToTrash(current.id);
          await this.autosave.clear(current.id);
          this.active.set(null);
          await this.router.navigate(['/goals']);
        } catch (e) {
          this.errors.report(e);
        }
      },
    );
  }

  private patch(mutate: (current: Goal) => Goal): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    const next = mutate(current);
    if (next === current) return;
    this.active.set(next);
    this.scheduleSave(next);
  }

  private async loadGoal(id: string): Promise<void> {
    try {
      const goal = await this.goalsService.read(id);
      this.active.set(goal);
      this.status.set('saved');
    } catch (e) {
      this.errors.report(e);
      this.active.set(null);
    }
  }

  private scheduleSave(goal: Goal): void {
    this.status.set('unsaved');
    this.autosave.schedule<Goal>(goal.id, GOAL_KIND, () => goal, {
      onFlush: async (payload) => {
        this.status.set('saving');
        try {
          await this.goalsService.save(payload);
          await this.autosave.clear(payload.id);
          this.status.set('saved');
        } catch (e) {
          this.errors.report(this.withReauthIfNeeded(e, () => this.scheduleSave(payload)));
          this.status.set('unsaved');
        }
      },
    });
  }

  private withReauthIfNeeded(error: unknown, retry?: () => void): unknown {
    return withReauthIfNeeded(error, () => this.workspace.reauthorize(), retry);
  }
}
