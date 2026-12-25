import { TestBed } from '@angular/core/testing';

import { AutosaveService } from '@core/autosave/autosave.service';
import { ErrorService } from '@core/errors/error.service';
import { WorkspaceService } from '@core/fs/workspace.service';

import { NOTE_KIND, type Note } from '../models/note.types';
import { NoteSavesService } from './note-saves.service';
import { NotesService } from './notes.service';

const note = (title: string): Note => ({ id: 'n1', title }) as Note;

describe('NoteSavesService', () => {
  let flush: () => Promise<void>;
  const save = vi.fn();
  const clear = vi.fn(() => Promise.resolve());
  const report = vi.fn();

  const setup = (): NoteSavesService => {
    save.mockReset();
    clear.mockClear();
    report.mockClear();
    const schedule = (
      _id: string,
      kind: string,
      read: () => Note,
      opts: { onFlush: (payload: Note) => Promise<void> },
    ): void => {
      expect(kind).toBe(NOTE_KIND);
      flush = () => opts.onFlush(read());
    };
    TestBed.configureTestingModule({
      providers: [
        { provide: NotesService, useValue: { save } },
        { provide: AutosaveService, useValue: { schedule, clear } },
        { provide: ErrorService, useValue: { report } },
        { provide: WorkspaceService, useValue: { reauthorize: vi.fn() } },
      ],
    });
    return TestBed.inject(NoteSavesService);
  };

  it('keeps the unsaved version until it reaches the disk', async () => {
    const saves = setup();
    save.mockResolvedValue(undefined);
    saves.schedule(note('a'));
    expect(saves.statusOf('n1')).toBe('unsaved');
    expect(saves.unsaved('n1')?.title).toBe('a');
    await flush();
    expect(saves.statusOf('n1')).toBe('saved');
    expect(saves.unsaved('n1')).toBeUndefined();
    expect(clear).toHaveBeenCalledWith('n1');
  });

  it('does not drop edits made while a save is running', async () => {
    const saves = setup();
    let finish = (): void => undefined;
    save.mockReturnValue(new Promise<void>((resolve) => (finish = resolve)));
    saves.schedule(note('a'));
    const running = flush();
    expect(saves.statusOf('n1')).toBe('saving');
    saves.schedule(note('b'));
    finish();
    await running;
    expect(saves.unsaved('n1')?.title).toBe('b');
    expect(clear).not.toHaveBeenCalled();
  });

  it('reports a failed save and keeps the text', async () => {
    const saves = setup();
    save.mockRejectedValue(new Error('disk'));
    saves.schedule(note('a'));
    await flush();
    expect(report).toHaveBeenCalledOnce();
    expect(saves.statusOf('n1')).toBe('unsaved');
    expect(saves.unsaved('n1')?.title).toBe('a');
  });
});
