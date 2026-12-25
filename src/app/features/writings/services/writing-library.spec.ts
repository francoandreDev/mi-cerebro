import { DEFAULT_WRITING_REMINDER, type WritingSummary } from '../models/writing.types';
import { filterWritings, groupByFolder, inFolder, sortWritings } from './writing-library';

const writing = (title: string, extra: Partial<WritingSummary> = {}): WritingSummary => ({
  id: title,
  title,
  deadline: null,
  reminder: DEFAULT_WRITING_REMINDER,
  updatedAt: '2026-01-01T00:00:00.000Z',
  tags: [],
  folder: '',
  position: '',
  preview: '',
  wordCount: 0,
  ...extra,
});
const titles = (list: readonly WritingSummary[]): readonly string[] => list.map((w) => w.title);

describe('writing library', () => {
  const list = [
    writing('raíz'),
    writing('cuento', { folder: 'ficcion', tags: ['t1'], wordCount: 10 }),
    writing('novela', { folder: 'ficcion/larga', wordCount: 90 }),
    writing('otro', { folder: 'ficciones' }),
  ];

  it('looks inside subfolders only when asked, without matching by prefix', () => {
    expect(titles(inFolder(list, 'ficcion', false))).toEqual(['cuento']);
    expect(titles(inFolder(list, 'ficcion', true))).toEqual(['cuento', 'novela']);
    expect(inFolder(list, '', true)).toHaveLength(4);
  });

  it('combines text (accent-insensitive) and tags', () => {
    expect(titles(filterWritings(list, { query: 'RAIZ', tagIds: new Set() }))).toEqual(['raíz']);
    expect(titles(filterWritings(list, { query: '', tagIds: new Set(['t1']) }))).toEqual([
      'cuento',
    ]);
    expect(filterWritings(list, { query: 'raiz', tagIds: new Set(['t1']) })).toEqual([]);
  });

  it('sorts by length and by title', () => {
    expect(titles(sortWritings(list, 'wordCount')).slice(0, 2)).toEqual(['novela', 'cuento']);
    expect(titles(sortWritings(list, 'title'))[0]).toBe('cuento');
  });

  it('groups by folder with the loose ones last', () => {
    expect(groupByFolder(list, 'Sin carpeta').map((g) => g.label)).toEqual([
      'ficcion',
      'ficcion/larga',
      'ficciones',
      'Sin carpeta',
    ]);
  });
});
