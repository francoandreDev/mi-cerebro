import { describe, expect, it } from 'vitest';

import { splitTitleDate } from './title-date';

// 2026-12-25 is a Friday.
const TODAY = '2026-12-25';
const parse = (raw: string) => splitTitleDate(raw, TODAY);

describe('splitTitleDate', () => {
  it.each([
    ['Llamar al seguro mañana', 'Llamar al seguro', '2026-12-26'],
    ['Pagar hoy', 'Pagar', '2026-12-25'],
    ['Regar pasado mañana', 'Regar', '2026-12-27'],
    ['Turno para el lunes', 'Turno', '2026-12-28'],
    ['Entregar el viernes', 'Entregar', '2027-01-01'],
    ['Renovar el pasaporte el 6 de enero', 'Renovar el pasaporte', '2027-01-06'],
    ['Renovar 6 ene', 'Renovar', '2027-01-06'],
    ['Vacunas 30/12', 'Vacunas', '2026-12-30'],
    ['Revisar en 10 días', 'Revisar', '2027-01-04'],
  ])('%s', (raw, title, date) => {
    expect(parse(raw)).toEqual({ title, date });
  });

  it.each([
    'Comprar harina',
    'Correr a la mañana',
    'Película del domingo',
    'Mañana',
    'Cita 31/02',
    'Comprar 6 enchufes',
  ])('leaves "%s" as typed', (raw) => {
    expect(parse(raw)).toEqual({ title: raw, date: null });
  });
});
