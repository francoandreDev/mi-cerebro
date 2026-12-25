import { describe, expect, it } from 'vitest';

import { inferCapture } from './dated-capture.service';

describe('inferCapture', () => {
  // Wed 2026-07-01
  const now = new Date(2026, 6, 1, 10, 0, 0);

  it('takes plain text as a note', () => {
    expect(inferCapture('  Idea para el patio ', now)).toEqual({
      kind: 'note',
      title: 'Idea para el patio',
      day: null,
      time: null,
    });
  });

  it('takes a day without an hour as a task', () => {
    expect(inferCapture('Pagar la luz el viernes', now)).toEqual({
      kind: 'task',
      title: 'Pagar la luz',
      day: '2026-07-03',
      time: null,
    });
  });

  it('takes an hour as a reminder', () => {
    expect(inferCapture('Llamar a papá mañana a las 13:40', now)).toEqual({
      kind: 'reminder',
      title: 'Llamar a papá',
      day: '2026-07-02',
      time: '13:40',
    });
  });
});
