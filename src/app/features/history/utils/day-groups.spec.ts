import { TestBed } from '@angular/core/testing';

import { I18nService } from '@core/i18n/i18n.service';

import { groupByDay, timeOf } from './day-groups';

describe('day-groups', () => {
  const i18n = TestBed.inject(I18nService);
  const zone = 'America/Argentina/Buenos_Aires';

  it('groups by calendar day in the chosen zone', () => {
    const now = new Date('2026-12-25T15:00:00Z');
    const dates = [
      '2026-12-25T14:39:00Z',
      '2026-12-25T03:30:00Z',
      '2026-12-25T01:30:00Z',
      '2026-12-22T12:00:00Z',
      '2025-06-01T12:00:00Z',
    ].map((d) => ({ date: new Date(d) }));
    const groups = groupByDay(dates, now, zone, i18n.t.bind(i18n));
    expect(groups.map((g) => [g.label, g.items.length])).toEqual([
      ['Hoy', 2],
      ['Ayer', 1],
      ['Martes 22 de diciembre', 1],
      ['Domingo 1 de junio de 2025', 1],
    ]);
  });

  it('writes the time with two digits', () => {
    expect(timeOf(new Date('2026-12-25T03:05:00Z'), zone)).toBe('00:05');
  });
});
