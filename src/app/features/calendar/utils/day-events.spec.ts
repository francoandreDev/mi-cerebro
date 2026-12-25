import { describe, expect, it } from 'vitest';

import type { CalendarEvent } from '@core/calendar/calendar-event.types';

import { groupEventsByDay } from './day-events';

const event = (id: string, overrides: Partial<CalendarEvent> = {}): CalendarEvent => ({
  id,
  entityId: id,
  kind: 'task',
  title: id,
  date: '2026-12-25',
  time: null,
  tags: [],
  done: false,
  ...overrides,
});

describe('groupEventsByDay', () => {
  it('lists pending before done and tasks before reminders', () => {
    const days = groupEventsByDay(
      [event('done', { done: true }), event('rem', { kind: 'reminder' }), event('task')],
      '2026-12-25',
    );
    expect(days.get('2026-12-25')?.map((e) => e.id)).toEqual(['task', 'rem', 'done']);
  });

  it('marks as overdue only pending tasks and goals of past days', () => {
    const past = { date: '2026-12-23' };
    const days = groupEventsByDay(
      [
        event('late', past),
        event('closed', { ...past, done: true }),
        event('note', { ...past, kind: 'note' }),
        event('today'),
      ],
      '2026-12-25',
    );
    const overdue = [...days.values()].flat().filter((e) => e.overdue);
    expect(overdue.map((e) => e.id)).toEqual(['late']);
  });
});
