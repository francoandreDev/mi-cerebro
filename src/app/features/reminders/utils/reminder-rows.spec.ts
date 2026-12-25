import { describe, expect, it } from 'vitest';

import { es } from '@core/i18n/locales/es';
import type { Tag } from '@core/tags/tag.types';

import type { ReminderSummary } from '../models/reminder.types';
import {
  dayLabel,
  groupByDay,
  groupByTag,
  matchesFilter,
  toRow,
  type RowContext,
} from './reminder-rows';

// Fri 2026-12-25 13:40
const context: RowContext = {
  now: new Date(2026, 11, 25, 13, 40),
  t: (key, params = {}) =>
    es[key].replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? '')),
  leadMinutes: () => 1440,
};

const reminder = (overrides: Partial<ReminderSummary> = {}): ReminderSummary => ({
  id: 'r',
  title: 'R',
  dueAt: '2026-12-25T14:40',
  nextPingAt: '2026-12-25T14:10',
  done: false,
  paused: false,
  recurrence: null,
  sourceKind: null,
  sourceId: null,
  tags: [],
  note: '',
  updatedAt: '',
  ...overrides,
});
const detail = (overrides: Partial<ReminderSummary>): string =>
  toRow(reminder(overrides), context).detail;

describe('toRow', () => {
  it('tells what is waiting for an answer from what is still ahead', () => {
    const rang = toRow(reminder({ dueAt: '2026-12-25T09:05' }), context);
    expect(rang).toMatchObject({ time: '9:05', waiting: true, detail: 'Sonó hace 5 horas' });
    expect(toRow(reminder(), context)).toMatchObject({ waiting: false, detail: 'En 1 hora' });
  });

  it('says when a later one starts to ping, or its next ping once started', () => {
    const dueAt = '2026-12-26T15:40';
    expect(detail({ dueAt, nextPingAt: '2026-12-25T15:40' })).toBe(
      'Empieza a avisar hoy a las 15:40',
    );
    expect(detail({ dueAt, nextPingAt: '2026-12-26T09:40' })).toBe(
      'Próximo aviso mañana a las 9:40',
    );
  });

  it('adds repetition and origin, and never marks a paused one as waiting', () => {
    const paused = toRow(
      reminder({
        dueAt: '2026-12-24T10:00',
        paused: true,
        recurrence: { every: 2, unit: 'week' },
        sourceKind: 'goal',
        sourceId: 'g',
      }),
      context,
    );
    expect(paused).toMatchObject({
      waiting: false,
      sourced: true,
      detail: 'En pausa · Cada 2 semanas · Meta',
    });
  });
});

describe('dayLabel', () => {
  it('names near days and dates the far ones', () => {
    const label = (day: string): string => dayLabel(day, context.now, context.t);
    expect(label('2026-12-25')).toBe('Hoy');
    expect(label('2026-12-26')).toBe('Mañana');
    expect(label('2026-12-28')).toBe('Lunes 28');
    expect(label('2027-01-15')).toBe('Viernes 15 de enero');
    expect(label('')).toBe('Sin fecha');
  });
});

describe('groups', () => {
  it('sorts days and leaves the undated ones last', () => {
    const list = [
      reminder({ id: 'none', dueAt: '' }),
      reminder({ id: 'b', dueAt: '2026-12-26T10:00' }),
      reminder({ id: 'a' }),
    ];
    expect(groupByDay(list, context).map((g) => g.label)).toEqual(['Hoy', 'Mañana', 'Sin fecha']);
  });

  it('repeats a reminder under each of its tags and keeps the untagged last', () => {
    const tags = [
      { id: 't1', label: 'Salud' },
      { id: 't2', label: 'Casa' },
    ] as Tag[];
    const groups = groupByTag(
      [reminder({ id: 'both', tags: ['t1', 't2'] }), reminder({ id: 'loose' })],
      tags,
      context,
    );
    expect(groups.map((g) => [g.label, g.rows.map((r) => r.summary.id)])).toEqual([
      ['Casa', ['both']],
      ['Salud', ['both']],
      ['Sin categoría', ['loose']],
    ]);
    expect(groups[0]?.rows[0]?.detail).toBe('Hoy · En 1 hora');
  });
});

describe('matchesFilter', () => {
  it('looks into title and note, and includes both ends of the range', () => {
    const r = reminder({ title: 'Llamar', note: 'por el gas' });
    const all = { query: '', from: '', to: '' };
    expect(matchesFilter(r, { ...all, query: 'GAS' })).toBe(true);
    expect(matchesFilter(r, { ...all, query: 'agua' })).toBe(false);
    expect(matchesFilter(r, { query: '', from: '2026-12-25', to: '2026-12-25' })).toBe(true);
    expect(matchesFilter(r, { ...all, to: '2026-12-24' })).toBe(false);
  });
});
