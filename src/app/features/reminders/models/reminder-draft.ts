import type { Recurrence, RecurrenceUnit, Reminder, ReminderSummary } from './reminder.types';

export interface ReminderDraft {
  readonly title: string;
  readonly dueAt: string;
  readonly unit: RecurrenceUnit | 'none';
  readonly every: number;
  readonly paused: boolean;
  readonly tags: readonly string[];
  readonly note: string;
}

export const draftOf = (r: ReminderSummary): ReminderDraft => ({
  title: r.title,
  dueAt: r.dueAt,
  unit: r.recurrence?.unit ?? 'none',
  every: r.recurrence?.every ?? 1,
  paused: r.paused,
  tags: r.tags,
  note: r.note,
});

const recurrenceOf = (draft: ReminderDraft, current: Recurrence | null): Recurrence | null => {
  if (draft.unit === 'none') return null;
  const cycles = current?.cyclesCompleted;
  return {
    every: draft.every,
    unit: draft.unit,
    // why: an edit of the title must not reset the completed cycles to zero.
    ...(cycles === undefined ? {} : { cyclesCompleted: cycles }),
  };
};

export const applyDraft = (current: Reminder, draft: ReminderDraft): Reminder => ({
  ...current,
  // why: title and date of a derived reminder come from its goal, task or writing.
  ...(current.sourceKind ? {} : { title: draft.title.trim(), dueAt: draft.dueAt }),
  paused: draft.paused,
  recurrence: recurrenceOf(draft, current.recurrence),
  tags: draft.tags,
  note: draft.note,
});
