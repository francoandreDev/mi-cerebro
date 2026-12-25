import { Injectable, inject } from '@angular/core';

import { WorkspaceService } from '@core/fs/workspace.service';
import { entitySlugSegment } from '@core/routing/entity-slug';
import { GoalsService } from '@features/goals/services/goals.service';
import { NotesService } from '@features/notes/services/notes.service';
import { RemindersService } from '@features/reminders/services/reminders.service';
import { parseQuickAdd } from '@features/reminders/utils/parse-due';
import { TasksService } from '@features/tasks/services/tasks.service';

export type CaptureKind = 'note' | 'task' | 'reminder' | 'goal';

export interface CaptureDraft {
  readonly kind: CaptureKind;
  readonly title: string;
  /** YYYY-MM-DD, or null when the item has no date. */
  readonly day: string | null;
  /** HH:mm, only used by reminders. */
  readonly time: string | null;
}

export interface CapturedItem extends CaptureDraft {
  readonly route: readonly string[];
}

const DEFAULT_TIME = '09:00';

// why: an hour asks to be told ("llamar a papá mañana a las 9"), a day alone is something
//      to get done, and plain text is a note. It is only the preselected option: the
//      person sees it and can change it before pressing Enter.
export const inferCapture = (raw: string, now: Date = new Date()): CaptureDraft => {
  const parsed = parseQuickAdd(raw, now);
  if (!parsed.hasDate) return { kind: 'note', title: raw.trim(), day: null, time: null };
  const [day = null, time = null] = parsed.dueAt.split('T');
  return {
    kind: parsed.hasTime ? 'reminder' : 'task',
    title: parsed.title,
    day,
    time: parsed.hasTime ? time : null,
  };
};

// why: creates any dated entity with its date already set. Lives in core because Hoy and
//      Calendario need it and neither may import the owning features (rule 10).
@Injectable({ providedIn: 'root' })
export class DatedCaptureService {
  private readonly workspace = inject(WorkspaceService);
  private readonly notes = inject(NotesService);
  private readonly tasks = inject(TasksService);
  private readonly goals = inject(GoalsService);
  private readonly reminders = inject(RemindersService);

  async create(draft: CaptureDraft): Promise<CapturedItem> {
    await this.workspace.ensureWritable();
    if (draft.kind === 'reminder') return this.createReminder(draft);
    return { ...draft, route: await this.createEntity(draft) };
  }

  // why: without a date it gets the default slot; the caller has to show the real one.
  private async createReminder(draft: CaptureDraft): Promise<CapturedItem> {
    const { title, day, time } = draft;
    const dueAt = day ? `${day}T${time ?? DEFAULT_TIME}` : undefined;
    const created = await this.reminders.create(title, dueAt);
    const [dueDay = null, dueTime = null] = created.dueAt.split('T');
    return { ...draft, day: dueDay, time: dueTime, route: ['/reminders'] };
  }

  private async createEntity({ kind, title, day }: CaptureDraft): Promise<string[]> {
    if (kind === 'note') {
      const note = await this.notes.create(title);
      if (day) await this.notes.save({ ...note, scheduledFor: day });
      return ['/notes', entitySlugSegment(title, note.id)];
    }
    if (kind === 'task') {
      const task = await this.tasks.create(title);
      if (day) await this.tasks.save({ ...task, dueDates: [day] });
      return ['/tasks', entitySlugSegment(title, task.id)];
    }
    const goal = await this.goals.create(title);
    if (day) await this.goals.patch(goal.id, { deadline: day });
    return ['/goals', entitySlugSegment(title, goal.id)];
  }
}
