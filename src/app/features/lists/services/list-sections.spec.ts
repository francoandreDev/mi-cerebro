import type { Tag } from '@core/tags/tag.types';

import type { ListSummary } from '../models/list.types';
import {
  UNTAGGED_KEY,
  alphaSections,
  matchesQuery,
  recentFirst,
  tagSections,
} from './list-sections';

const list = (title: string, extra: Partial<ListSummary> = {}): ListSummary => ({
  id: title,
  title,
  updatedAt: '2026-01-01T00:00:00.000Z',
  tags: [],
  folder: '',
  position: '',
  previewItems: [],
  itemCount: 0,
  ...extra,
});

describe('list sections', () => {
  it('groups by first letter ignoring accents, keeping Ñ and # apart', () => {
    const sections = alphaSections([list('ñoquis'), list('Álbumes'), list('2026'), list('Auto')]);
    expect(sections.map((s) => s.key)).toEqual(['A', 'Ñ', '#']);
    expect(sections[0]?.lists.map((l) => l.title)).toEqual(['Álbumes', 'Auto']);
  });

  it('puts lists without a known tag at the end', () => {
    const tag = { id: 't1', label: 'casa', color: '#fff' } as unknown as Tag;
    const sections = tagSections(
      [list('a', { tags: ['t1'] }), list('b'), list('c', { tags: ['deleted'] })],
      [tag],
      'Sin etiqueta',
    );
    expect(sections.map((s) => s.key)).toEqual(['t1', UNTAGGED_KEY]);
    expect(sections[1]?.lists).toHaveLength(2);
  });

  it('orders by last change without touching the input', () => {
    const input = [list('viejo'), list('nuevo', { updatedAt: '2026-02-01T00:00:00.000Z' })];
    expect(recentFirst(input).map((l) => l.title)).toEqual(['nuevo', 'viejo']);
    expect(input[0]?.title).toBe('viejo');
  });

  it('searches titles and items without accents', () => {
    const l = list('Películas', { previewItems: ['Léxico'] });
    expect(matchesQuery(l, 'pelicula')).toBe(true);
    expect(matchesQuery(l, 'LEXICO')).toBe(true);
    expect(matchesQuery(l, 'auto')).toBe(false);
  });
});
