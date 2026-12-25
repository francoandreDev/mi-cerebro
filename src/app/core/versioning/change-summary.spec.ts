import { I18nService } from '@core/i18n/i18n.service';
import { TestBed } from '@angular/core/testing';

import {
  countKinds,
  describeChanges,
  entityTitle,
  kindCountsText,
  sortByKind,
  type ChangedPath,
} from './change-summary';

const edited = (...paths: string[]): ChangedPath[] =>
  paths.map((filepath) => ({ filepath, status: 'modified' }));

describe('change-summary', () => {
  const i18n = TestBed.inject(I18nService);
  const t = i18n.t.bind(i18n);

  it('names a single edited thing', () => {
    expect(describeChanges(edited('notes/casa/regalo.json'), t)).toBe('1 nota editada');
    expect(describeChanges([{ filepath: 'writings/a.json', status: 'added' }], t)).toBe(
      '1 escrito nuevo',
    );
    expect(describeChanges([{ filepath: 'tasks/a.json', status: 'deleted' }], t)).toBe(
      '1 tarea borrada',
    );
  });

  it('joins several kinds with "y"', () => {
    expect(describeChanges(edited('tasks/a.json', 'notes/a.json', 'tasks/b.json'), t)).toBe(
      '1 nota y 2 tareas',
    );
  });

  it('shortens the list when many kinds changed', () => {
    const paths = edited('notes/a.json', 'tasks/a.json', 'goals/a.json', 'lists/a.json');
    expect(describeChanges(paths, t)).toBe('1 nota, 1 tarea, 1 meta y más');
  });

  it('counts a chapter without counting its book twice', () => {
    const paths = edited('books/bolonia/_book.json', 'books/bolonia/chapters/llegada.json');
    expect(countKinds(paths)).toEqual([{ kind: 'chapter', n: 1 }]);
    expect(countKinds(edited('books/bolonia/_book.json'))).toEqual([{ kind: 'book', n: 1 }]);
  });

  it('leaves internal files out unless they are the only change', () => {
    const internal = '.mi-cerebro/writing-stats.json';
    expect(kindCountsText(countKinds(edited(internal, 'notes/a.json')), t)).toBe('1 nota');
    expect(describeChanges(edited(internal), t)).toBe('Datos internos');
  });

  it('does not take the leftover of an interrupted write for content', () => {
    const paths = edited('images/viaje/_gallery.json', 'images/viaje/_gallery.json.tmp');
    expect(countKinds(paths).filter((c) => c.kind !== 'internal')).toEqual([
      { kind: 'image', n: 1 },
    ]);
  });

  it('reads the title from the JSON and falls back to the path', () => {
    expect(entityTitle('notes/x.json', { title: 'Pan' })).toBe('Pan');
    expect(entityTitle('notes/frases-en-italiano.json', null)).toBe('Frases en italiano');
    expect(entityTitle('files/papeles-de-la-casa/items/10e6.zip', null)).toBe('Papeles de la casa');
    expect(entityTitle('books/mi-libro/_book.json', { title: '' })).toBe('Mi libro');
  });

  it('puts content before internal files', () => {
    const sorted = sortByKind(edited('.gitignore', 'tasks/a.json', 'notes/b.json'));
    expect(sorted.map((c) => c.filepath)).toEqual(['notes/b.json', 'tasks/a.json', '.gitignore']);
  });
});
