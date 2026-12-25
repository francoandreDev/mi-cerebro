import { describe, expect, it } from 'vitest';

import type { DashboardTaskItem } from '@core/dashboard/dashboard.types';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { es } from '@core/i18n/locales/es';

import { todaySummary } from './today-summary';

const t = (key: TranslationKey, params: Record<string, string | number> = {}): string =>
  es[key].replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? ''));

const task = (overrides: Partial<DashboardTaskItem> = {}): DashboardTaskItem => ({
  id: 't',
  title: 'T',
  done: false,
  dueDate: '2026-12-25',
  overdue: false,
  tags: [],
  ...overrides,
});
const NOW = new Date(2026, 11, 25, 11, 40);

describe('todaySummary', () => {
  it('counts what is pending, names the overdue one and the next reminder', () => {
    const tasks = [task({ overdue: true }), task(), task(), task({ done: true })];
    const next = { id: 'r', title: 'Regar', dueAt: '2026-12-25T14:40' };
    expect(todaySummary(tasks, next, NOW, t)).toBe(
      '3 tareas para hoy, una vencida. Próximo aviso a las 14:40.',
    );
  });

  it('says so when nothing is left and the reminder is another day', () => {
    const next = { id: 'r', title: 'Papá', dueAt: '2026-12-26T13:40' };
    expect(todaySummary([task({ done: true })], next, NOW, t)).toBe(
      'Nada pendiente para hoy. Próximo aviso mañana a las 13:40.',
    );
  });

  it('omits the reminder when there is none', () => {
    expect(todaySummary([task()], undefined, NOW, t)).toBe('1 tarea para hoy.');
  });
});
