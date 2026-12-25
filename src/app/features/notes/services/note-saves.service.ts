import { Injectable, inject, signal } from '@angular/core';

import { AutosaveService } from '@core/autosave/autosave.service';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import type { EntitySaveStatus } from '@shared/entity-editor/entity-editor.component';

import { NOTE_KIND, type Note } from '../models/note.types';
import { NotesService } from './notes.service';

interface PendingSave {
  readonly note: Note;
  readonly saving: boolean;
}

// why: the same note can be edited from the list's side pane and from its own page,
//      and leaving one screen starts a save that is still running when the other one
//      loads. Keeping the unsaved version here means nobody reads a stale file.
@Injectable({ providedIn: 'root' })
export class NoteSavesService {
  private readonly notes = inject(NotesService);
  private readonly autosave = inject(AutosaveService);
  private readonly workspace = inject(WorkspaceService);
  private readonly errors = inject(ErrorService);
  private readonly pending = signal<ReadonlyMap<string, PendingSave>>(new Map());

  statusOf(id: string): EntitySaveStatus {
    const entry = this.pending().get(id);
    if (!entry) return 'saved';
    return entry.saving ? 'saving' : 'unsaved';
  }

  /** The newest version not yet on disk, if any. */
  unsaved(id: string): Note | undefined {
    return this.pending().get(id)?.note;
  }

  schedule(note: Note): void {
    this.put(note.id, { note, saving: false });
    this.autosave.schedule<Note>(note.id, NOTE_KIND, () => note, {
      onFlush: (payload) => this.write(payload),
    });
  }

  async discard(id: string): Promise<void> {
    this.put(id, null);
    await this.autosave.clear(id);
  }

  private async write(note: Note): Promise<void> {
    if (this.unsaved(note.id) !== note) return;
    this.put(note.id, { note, saving: true });
    try {
      await this.notes.save(note);
      // why: edits made while writing are newer than what just landed on disk.
      if (this.unsaved(note.id) !== note) return;
      this.put(note.id, null);
      await this.autosave.clear(note.id);
    } catch (e) {
      const retry = (): void => this.schedule(this.unsaved(note.id) ?? note);
      this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize(), retry));
      const latest = this.unsaved(note.id);
      if (latest) this.put(note.id, { note: latest, saving: false });
    }
  }

  private put(id: string, entry: PendingSave | null): void {
    this.pending.update((prev) => {
      const next = new Map(prev);
      if (entry) next.set(id, entry);
      else next.delete(id);
      return next;
    });
  }
}
