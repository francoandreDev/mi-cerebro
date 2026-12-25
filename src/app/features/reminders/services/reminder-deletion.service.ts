import { Injectable, inject } from '@angular/core';

import { WorkspaceService } from '@core/fs/workspace.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { GoalDormantRemindersSyncService } from '@core/reminders/goal-dormant-reminders-sync.service';
import { GoalRemindersSyncService } from '@core/reminders/goal-reminders-sync.service';
import { TaskRemindersSyncService } from '@core/reminders/task-reminders-sync.service';
import { WritingRemindersSyncService } from '@core/reminders/writing-reminders-sync.service';

import type { Reminder, ReminderSourceKind, ReminderSummary } from '../models/reminder.types';
import { RemindersService } from './reminders.service';

const CONFIRM_KEY: Record<ReminderSourceKind, TranslationKey> = {
  goal: 'reminders.deleteGoalConfirm',
  'goal-dormant': 'reminders.deleteGoalDormantConfirm',
  task: 'reminders.deleteTaskConfirm',
  writing: 'reminders.deleteWritingConfirm',
};

// why: "delete" on a derived reminder really means "turn off the toggle on its source" —
//      the sync service deletes the file on its next tick, and would recreate it if only
//      the file was removed.
@Injectable({ providedIn: 'root' })
export class ReminderDeletionService {
  private readonly reminders = inject(RemindersService);
  private readonly workspace = inject(WorkspaceService);
  private readonly goals = inject(GoalRemindersSyncService);
  private readonly dormantGoals = inject(GoalDormantRemindersSyncService);
  private readonly tasks = inject(TaskRemindersSyncService);
  private readonly writings = inject(WritingRemindersSyncService);

  confirmKeyFor(r: ReminderSummary): TranslationKey | null {
    return r.sourceKind && r.sourceId ? CONFIRM_KEY[r.sourceKind] : null;
  }

  async disableSource({ sourceKind, sourceId }: ReminderSummary): Promise<void> {
    if (!sourceKind || !sourceId) return;
    await this.workspace.ensureWritable();
    if (sourceKind === 'goal') await this.goals.disableForGoal(sourceId);
    if (sourceKind === 'goal-dormant') await this.dormantGoals.disableForGoal(sourceId);
    if (sourceKind === 'task') await this.tasks.disableForTask(sourceId);
    if (sourceKind === 'writing') await this.writings.disableForWriting(sourceId);
  }

  /** Moves it to the trash and returns it, so it can be restored. */
  async trash(id: string): Promise<Reminder> {
    await this.workspace.ensureWritable();
    const current = await this.reminders.read(id);
    await this.reminders.deleteToTrash(id);
    return current;
  }
}
