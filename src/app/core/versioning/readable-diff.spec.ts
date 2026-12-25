import { TestBed } from '@angular/core/testing';

import { I18nService } from '@core/i18n/i18n.service';

import { bodyPairs, focusChange, readablePairs, type ReadableContext } from './readable-diff';

const doc = (...lines: string[]) => ({
  type: 'doc',
  content: lines.map((text) => ({ type: 'paragraph', content: [{ type: 'text', text }] })),
});

describe('readable-diff', () => {
  const i18n = TestBed.inject(I18nService);
  const ctx: ReadableContext = {
    t: i18n.t.bind(i18n),
    tagName: (id) => (id === 't1' ? 'casa' : null),
    date: (v) => `<${v}>`,
  };

  it('shows only the paragraph that changed', () => {
    const pairs = readablePairs(
      'notes/regalo.json',
      { title: 'Regalo', body: doc('Igual.', 'Un libro.'), updatedAt: '1' },
      { title: 'Regalo', body: doc('Igual.', 'Un libro o una lámpara.'), updatedAt: '2' },
      ctx,
    );
    expect(pairs).toEqual([{ label: null, before: 'Un libro.', after: 'Un libro o una lámpara.' }]);
  });

  it('translates the fields a person edits and skips the internal ones', () => {
    const pairs = readablePairs(
      'tasks/pan.json',
      { title: 'Pan', done: false, dueDates: ['2026-12-25'], tags: [], position: 'a' },
      { title: 'Pan', done: true, dueDates: [], tags: ['t1', 'gone'], position: 'b' },
      ctx,
    );
    expect(pairs).toEqual([
      { label: 'Etiquetas', before: null, after: 'casa' },
      { label: 'Hecha', before: 'No', after: 'Sí' },
      { label: 'Fecha', before: '<2026-12-25>', after: null },
    ]);
  });

  it('gives the whole text of something new, without the obvious fields', () => {
    const after = { title: 'Pan', body: doc('Harina.'), done: false, tags: [] };
    expect(readablePairs('tasks/pan.json', null, after, ctx)).toEqual([
      { label: null, before: null, after: 'Harina.' },
    ]);
  });

  it('keeps separate edits in separate pairs', () => {
    expect(bodyPairs('a\nigual\nb', 'A\nigual\nB')).toEqual([
      { label: null, before: 'a', after: 'A' },
      { label: null, before: 'b', after: 'B' },
    ]);
  });

  it('cuts long paragraphs around the change', () => {
    const same = 'x'.repeat(1000);
    const { before, after } = focusChange(`${same} viejo`, `${same} nuevo`);
    expect(before).toContain('viejo');
    expect(after).toContain('nuevo');
    expect(before!.length).toBeLessThan(500);
    expect(before!.startsWith('…')).toBe(true);
  });
});
