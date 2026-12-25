import { Injectable, inject } from '@angular/core';

import { WorkspaceService } from '@core/fs/workspace.service';
import type { Reminder } from '@features/reminders/models/reminder.types';
import { RemindersService } from '@features/reminders/services/reminders.service';
import { recallPaloma } from '@features/reminders/utils/paloma-flight';
import { nextDueAfter } from '@features/reminders/utils/recurrence';
import { MONDAY, SATURDAY, nextWeekdayAfter } from '@features/reminders/utils/snooze-presets';

import { wallClock } from '../dashboard/local-day';
import { ReminderSchedulerService } from './reminder-scheduler.service';
import { RemindersCadenceService } from './reminders-cadence.service';

const HOUR_MS = 3_600_000;

export type SnoozePreset = 'hour' | 'day' | 'monday' | 'weekend' | 'skip';

// why: "Hecho" and "Posponer" exist in three places (the page, the notice and Hoy). One
//      implementation, in core so Hoy can use it without importing the feature (rule 10).
@Injectable({ providedIn: 'root' })
export class ReminderActionsService {
  private readonly reminders = inject(RemindersService);
  private readonly workspace = inject(WorkspaceService);
  private readonly cadence = inject(RemindersCadenceService);
  private readonly scheduler = inject(ReminderSchedulerService);

  // why: a repeating reminder has no "done" state — answering it moves it to its next
  //      date. Marking it done would silently end the series.
  async complete(id: string): Promise<void> {
    await this.workspace.ensureWritable();
    this.answer(id);
    const current = await this.reminders.read(id);
    await this.reminders.save(rolledForward(current, Date.now()) ?? { ...current, done: true });
  }

  // why: the cadence closes any one-shot a day after its date, so reopening one with its old
  //      date would close it again on the next tick. It comes back an hour from now.
  async reopen(id: string): Promise<void> {
    await this.workspace.ensureWritable();
    const current = await this.reminders.read(id);
    const inAnHour = wallClock(new Date(Date.now() + HOUR_MS));
    const dueAt = current.dueAt > wallClock(new Date()) ? current.dueAt : inAnHour;
    await this.reminders.save({ ...current, done: false, dueAt, nextPingAt: dueAt });
  }

  // why: counted from now when the moment already passed; adding an hour to something that
  //      rang two hours ago would leave it still overdue.
  async snooze(id: string, preset: SnoozePreset): Promise<void> {
    await this.workspace.ensureWritable();
    this.answer(id);
    if (preset === 'skip') return this.cadence.skipNextSlot(id);
    const current = await this.reminders.read(id);
    const due = new Date(current.dueAt).getTime();
    const from = new Date(Math.max(Date.now(), Number.isNaN(due) ? 0 : due));
    const dueAt = wallClock(snoozedDate(from, preset));
    await this.reminders.save({ ...current, dueAt, nextPingAt: dueAt });
  }

  private answer(id: string): void {
    if (this.scheduler.active()?.id === id) this.scheduler.dismiss();
    recallPaloma(id);
  }
}

export const snoozedDate = (from: Date, preset: Exclude<SnoozePreset, 'skip'>): Date => {
  if (preset === 'monday') return nextWeekdayAfter(from, MONDAY);
  if (preset === 'weekend') return nextWeekdayAfter(from, SATURDAY);
  return new Date(from.getTime() + (preset === 'hour' ? 1 : 24) * HOUR_MS);
};

/** The reminder on its next date, or null when it does not repeat. */
export const rolledForward = (current: Reminder, nowMs: number): Reminder | null => {
  const rec = current.recurrence;
  if (!rec) return null;
  const due = new Date(current.dueAt).getTime();
  const next = nextDueAfter(current.dueAt, rec, Math.max(nowMs, Number.isNaN(due) ? 0 : due));
  if (next === null) return null;
  return {
    ...current,
    dueAt: next,
    nextPingAt: next,
    recurrence: { ...rec, cyclesCompleted: (rec.cyclesCompleted ?? 0) + 1 },
  };
};
