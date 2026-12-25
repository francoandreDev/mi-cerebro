import { TestBed } from '@angular/core/testing';

import { I18nService } from '@core/i18n/i18n.service';

import type { CommitEntry } from '../services/history.types';
import {
  countsFromMessage,
  isInternalOnly,
  isSideBranch,
  mainChange,
  plainSubject,
  restorableFiles,
  toChangeRow,
  type ChangeDigest,
} from './change-row';

const entry = (message: string, fromName: string | null = null): CommitEntry => ({
  oid: 'a'.repeat(40),
  shortOid: 'aaaaaaa',
  message,
  date: new Date('2026-12-25T11:39:00Z'),
  kinds: [],
  mergeGroup: fromName ? { id: 'g', fromName, intoName: 'Principal' } : null,
});

const digest = (title: string, ...paths: string[]): ChangeDigest => ({
  parent: 'p',
  title,
  changes: paths.map((filepath) => ({ filepath, status: 'modified' })),
});

describe('change-row', () => {
  const i18n = TestBed.inject(I18nService);
  const t = i18n.t.bind(i18n);

  it('uses the entity title and says what changed', () => {
    const row = toChangeRow(
      entry('auto: 1 note, 2 tasks (2026-12-25 11:20) [timer]'),
      digest('Rutina', 'notes/rutina.json', 'tasks/a.json', 'tasks/b.json'),
      [],
      t,
    );
    expect(row.title).toBe('Rutina');
    expect(row.summary).toBe('1 nota y 2 tareas');
  });

  it('shows the counts of the message while the commit is not read yet', () => {
    const row = toChangeRow(entry('auto: 2 notes (2026-12-25 11:20) [timer]'), undefined, [], t);
    expect(row.title).toBe('Cambios guardados');
    expect(row.summary).toBe('2 notas');
  });

  it('explains restores, merges and the first version', () => {
    const note = digest('Regalo', 'notes/regalo.json');
    const summary = (message: string, from: string | null = null): string =>
      toChangeRow(entry(message, from), note, [], t).summary;
    expect(summary('restore: notes/regalo.json desde 1234567')).toBe(
      'Versión restaurada. 1 nota editada',
    );
    expect(summary('before-restore: snapshot antes de restaurar 1234567')).toBe(
      'Guardado antes de restaurar. 1 nota editada',
    );
    expect(summary('merge: notes/regalo.json', 'Ensayo corto')).toBe(
      'Unido desde Ensayo corto. 1 nota editada',
    );
    expect(toChangeRow(entry('auto: 9 notes'), { ...note, parent: null }, [], t).title).toBe(
      'Primera versión guardada',
    );
  });

  it('finds the title of a comment or a draft in its message', () => {
    const row = toChangeRow(entry('auto [borrador]: Contra la prisa (2 marcas)'), undefined, [], t);
    expect(row.title).toBe('Contra la prisa');
  });

  it('recognises versions with nothing but internal files', () => {
    expect(isInternalOnly(entry('auto: 1 .mi-cerebro (x) [timer]'), undefined)).toBe(true);
    expect(isInternalOnly(entry('auto: 1 .mi-cerebro, 1 note (x)'), undefined)).toBe(false);
    expect(isInternalOnly(entry('x'), digest('', '.mi-cerebro/settings.json'))).toBe(true);
  });

  it('restores the content and leaves out tags, internal files and deletions', () => {
    const paths = (list: readonly { filepath: string }[]): string[] => list.map((c) => c.filepath);
    const mixed = [
      ...digest('', 'notes/a.json', 'tags.json', '.mi-cerebro/x.json').changes,
      { filepath: 'tasks/gone.json', status: 'deleted' as const },
    ];
    expect(paths(restorableFiles(mixed))).toEqual(['notes/a.json']);
    expect(paths(restorableFiles(mixed.slice(3)))).toEqual(['tasks/gone.json']);
    expect(restorableFiles(digest('', 'drafts/a.json').changes)).toEqual([]);
  });

  it('writes the first line of any commit in plain words', () => {
    expect(plainSubject('auto: 1 note, 2 tasks (2026-12-25 11:20) [timer]', t)).toBe(
      '1 nota y 2 tareas',
    );
    expect(plainSubject('restore: notes/pan-de-masa.json desde 1234567', t)).toBe('Pan de masa');
    expect(plainSubject('before-restore: snapshot antes de restaurar 1234567', t)).toBe(
      'Guardado antes de restaurar.',
    );
    expect(plainSubject('initial import\n\nbody', t)).toBe('initial import');
  });

  it('reads the counts and the main change', () => {
    expect(countsFromMessage('auto: 1 tags.json, 2 tracks (x)')).toEqual([
      { kind: 'tag', n: 1 },
      { kind: 'music', n: 2 },
    ]);
    expect(mainChange(digest('', 'tasks/a.json', 'notes/a.json').changes)?.filepath).toBe(
      'notes/a.json',
    );
    expect(isSideBranch(digest('', 'comments/a.json').changes)).toBe(true);
    expect(isSideBranch(digest('', 'comments/a.json', 'notes/a.json').changes)).toBe(false);
  });
});
