import { describe, expect, it } from 'vitest';

import { es } from '@core/i18n/locales/es';

import { SETTINGS_CATALOG, matchSettings } from './settings-catalog';

const find = (query: string): string[] => [...matchSettings(query, (key) => es[key])];

describe('matchSettings', () => {
  it('returns every setting when nothing was typed', () => {
    expect(find('  ')).toHaveLength(SETTINGS_CATALOG.length);
  });

  it('ignores accents and case', () => {
    expect(find('ZONA HORARIA')).toEqual(['timezone']);
    expect(find('animacion')).toContain('doves');
  });

  it('needs every typed word', () => {
    expect(find('metas reposo')).toEqual(['goalsDormant']);
  });

  it.each([
    ['oscuro', 'theme'],
    ['acento', 'theme'],
    ['token', 'github'],
    ['autocommit', 'autocommit'],
    ['zip', 'export'],
    ['compactar', 'compaction'],
    ['reindexar', 'reindex'],
    ['biografía', 'authorBio'],
  ])('finds "%s"', (query, id) => {
    expect(find(query)).toContain(id);
  });

  it('returns nothing for text that no setting has', () => {
    expect(find('xyzzy')).toEqual([]);
  });
});
