import { describe, expect, it } from 'vitest';

import { buildMonthWeeks, formatDayMonth, startOfWeek, weekdayAndDay } from './calendar-dates';

describe('buildMonthWeeks', () => {
  it('starts on monday and drops the weeks of the next month', () => {
    const december = buildMonthWeeks(2026, 11);
    expect(december).toHaveLength(35);
    expect(december[0]?.iso).toBe('2026-11-30');
    expect(december.at(-1)?.iso).toBe('2027-01-03');
  });

  it('keeps six weeks when the month needs them and four when it fits', () => {
    expect(buildMonthWeeks(2026, 7)).toHaveLength(42);
    expect(buildMonthWeeks(2027, 1)).toHaveLength(28);
  });
});

describe('labels', () => {
  it('names days in Spanish', () => {
    expect(weekdayAndDay('2026-12-25')).toBe('Viernes 25');
    expect(formatDayMonth('2026-12-21')).toBe('21 de diciembre');
    expect(startOfWeek('2026-12-25')).toBe('2026-12-21');
  });
});
