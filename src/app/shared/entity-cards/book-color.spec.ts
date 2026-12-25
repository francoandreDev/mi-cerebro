import { describe, expect, it } from 'vitest';

import { bookColor, contrastWithWhite } from './book-color';

const parse = (hsl: string): [number, number, number] => {
  const [h, s, l] = [...hsl.matchAll(/[\d.]+/g)].map((m) => Number(m[0]));
  return [h!, s!, l!];
};

describe('bookColor', () => {
  it('is stable for the same id and respects a chosen accent', () => {
    expect(bookColor('abc')).toBe(bookColor('abc'));
    expect(bookColor('abc', '#123456')).toBe('#123456');
  });

  it('keeps white titles readable for any id', () => {
    for (let i = 0; i < 400; i++) {
      expect(contrastWithWhite(...parse(bookColor(`book-${i}`)))).toBeGreaterThanOrEqual(5.5);
    }
  });
});
