import { describe, expect, it } from 'vitest';

import { es } from '@core/i18n/locales/es';
import type { TranslationKey } from '@core/i18n/i18n.types';

import { inSentence, reminderDistance } from './reminder-text';

const t = (key: TranslationKey, params: Record<string, string | number> = {}): string =>
  es[key].replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? ''));

// Fri 2026-12-25 13:40
const NOW = new Date(2026, 11, 25, 13, 40);

describe('reminderDistance', () => {
  it('says how long ago it rang', () => {
    expect(reminderDistance('2026-12-25T11:40', NOW, t)).toBe('Sonó hace 2 horas');
    expect(reminderDistance('2026-12-25T13:35', NOW, t)).toBe('Sonó hace 5 minutos');
    expect(reminderDistance('2026-12-24T13:40', NOW, t)).toBe('Sonó hace 1 día');
  });

  it('says how long is left', () => {
    expect(reminderDistance('2026-12-25T14:40', NOW, t)).toBe('En 1 hora');
    expect(reminderDistance('2026-12-28T14:40', NOW, t)).toBe('En 3 días');
  });

  it('is empty without a date', () => {
    expect(reminderDistance('', NOW, t)).toBe('');
  });
});

describe('inSentence', () => {
  it('adds the hour only to near days', () => {
    expect(inSentence('2026-12-25T18:00', NOW, t)).toBe('hoy a las 18:00');
    expect(inSentence('2026-12-27T14:40', NOW, t)).toBe('el domingo');
  });
});
