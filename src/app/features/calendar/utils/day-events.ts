import type { CalendarEvent, CalendarEventKind } from '@core/calendar/calendar-event.types';

export interface DayEvent extends CalendarEvent {
  readonly overdue: boolean;
}

const KIND_ORDER: Record<CalendarEventKind, number> = { task: 0, goal: 1, reminder: 2, note: 3 };

const withOverdue = (e: CalendarEvent, today: string): DayEvent => ({
  ...e,
  overdue: !e.done && e.date < today && (e.kind === 'task' || e.kind === 'goal'),
});

/** Events per day, what is still pending first. */
export const groupEventsByDay = (
  events: readonly CalendarEvent[],
  today: string,
): ReadonlyMap<string, readonly DayEvent[]> => {
  const days = new Map<string, DayEvent[]>();
  for (const e of events) {
    const day = days.get(e.date) ?? [];
    day.push(withOverdue(e, today));
    days.set(e.date, day);
  }
  for (const day of days.values()) {
    day.sort((a, b) => Number(a.done) - Number(b.done) || KIND_ORDER[a.kind] - KIND_ORDER[b.kind]);
  }
  return days;
};
