import { shortDate, type ShortDateInput, type ShortDateMode } from './short-date';

const TZ = 'America/Argentina/Buenos_Aires';
// why: Friday 25 Dec 2026, 13:00 in Buenos Aires (UTC-3).
const NOW = new Date('2026-12-25T16:00:00Z');
const fmt = (value: ShortDateInput, mode: ShortDateMode): string => shortDate(value, mode, NOW, TZ);

describe('shortDate', () => {
  it('stamps edits like the boards', () => {
    expect(fmt('2026-12-25T14:39:00Z', 'stamp')).toBe('11:39');
    expect(fmt('2026-12-24T14:39:00Z', 'stamp')).toBe('ayer');
    expect(fmt('2026-12-21T14:39:00Z', 'stamp')).toBe('21 dic');
    expect(fmt('2024-12-21T14:39:00Z', 'stamp')).toBe('21 dic 2024');
  });

  it('uses the configured timezone to decide the day', () => {
    expect(fmt('2026-12-25T02:30:00Z', 'stamp')).toBe('ayer');
  });

  it('shows elapsed time only for today', () => {
    expect(fmt('2026-12-25T15:59:50Z', 'ago')).toBe('ahora');
    expect(fmt('2026-12-25T15:55:00Z', 'ago')).toBe('hace 5 min');
    expect(fmt('2026-12-25T14:55:00Z', 'ago')).toBe('hace 1 h');
    expect(fmt('2026-12-24T14:55:00Z', 'ago')).toBe('ayer');
  });

  it('names near days and keeps wall-clock values untouched', () => {
    expect(fmt('2026-12-25', 'day')).toBe('Hoy');
    expect(fmt('2026-12-26', 'day')).toBe('Mañana');
    expect(fmt('2026-12-27', 'day')).toBe('Domingo');
    expect(fmt('2027-01-06', 'day')).toBe('6 ene');
    expect(fmt('2026-12-25T14:40', 'when')).toBe('14:40');
    expect(fmt('2026-12-26T09:05', 'when')).toBe('Mañana, 9:05');
    expect(fmt('2026-12-28T14:40', 'when')).toBe('Lunes, 14:40');
  });

  it('counts what is left or overdue', () => {
    expect(fmt('2026-12-25', 'left')).toBe('Vence hoy');
    expect(fmt('2026-12-26', 'left')).toBe('Queda 1 día');
    expect(fmt('2027-01-14', 'left')).toBe('Quedan 20 días');
    expect(fmt('2027-05-24', 'left')).toBe('Quedan 5 meses');
    expect(fmt('2026-12-23', 'left')).toBe('Vencida hace 2 días');
  });

  it('writes the heading and returns unparseable input as is', () => {
    expect(fmt('2026-12-25', 'long')).toBe('Viernes 25 de diciembre');
    expect(fmt('nada', 'day')).toBe('nada');
  });
});
