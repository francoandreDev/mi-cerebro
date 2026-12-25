import { describe, expect, it } from 'vitest';

import type { Reminder } from '@features/reminders/models/reminder.types';

import { rolledForward, snoozedDate } from './reminder-actions.service';

const reminder = (overrides: Partial<Reminder>): Reminder => ({
  id: 'r1',
  title: 'Regar',
  dueAt: '2026-07-01T09:00',
  nextPingAt: '2026-07-01T09:00',
  done: false,
  paused: false,
  recurrence: null,
  tags: [],
  note: '',
  createdAt: '',
  updatedAt: '',
  schemaVersion: 6,
  ...overrides,
});

describe('rolledForward', () => {
  it('returns null for a one-shot', () => {
    expect(rolledForward(reminder({}), Date.now())).toBeNull();
  });

  it('moves a repeating reminder to its next date and counts the cycle', () => {
    const now = new Date(2026, 6, 1, 12, 0).getTime();
    const next = rolledForward(reminder({ recurrence: { every: 1, unit: 'day' } }), now);
    expect(next).toMatchObject({
      dueAt: '2026-07-02T09:00',
      done: false,
      recurrence: { cyclesCompleted: 1 },
    });
  });

  it('skips the current date when it is answered early', () => {
    const now = new Date(2026, 6, 1, 7, 0).getTime();
    const next = rolledForward(reminder({ recurrence: { every: 1, unit: 'week' } }), now);
    expect(next?.dueAt).toBe('2026-07-08T09:00');
  });
});

describe('snoozedDate', () => {
  const from = new Date(2026, 6, 1, 12, 30);

  it('adds an hour or a day', () => {
    expect(snoozedDate(from, 'hour')).toEqual(new Date(2026, 6, 1, 13, 30));
    expect(snoozedDate(from, 'day')).toEqual(new Date(2026, 6, 2, 12, 30));
  });

  it('jumps to the next monday and saturday', () => {
    expect(snoozedDate(from, 'monday')).toEqual(new Date(2026, 6, 6, 9, 0));
    expect(snoozedDate(from, 'weekend')).toEqual(new Date(2026, 6, 4, 9, 0));
  });
});
