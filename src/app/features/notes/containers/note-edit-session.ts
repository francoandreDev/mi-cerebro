import { computed, inject, signal } from '@angular/core';
import type { JSONContent } from '@tiptap/core';

import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import { EntityLockController } from '@core/locks/entity-lock.controller';
import { LockService } from '@core/locks/lock.service';
import { TagsService } from '@core/tags/tags.service';

import { NOTE_KIND, type Note } from '../models/note.types';
import { NoteSavesService } from '../services/note-saves.service';
import { NotesService } from '../services/notes.service';

// One open note: what is shown, whether it is saved and whether this tab may write.
// Shared by the note page and the side pane of the list. Create it in an injection
// context.
export class NoteEditSession {
  private readonly notes = inject(NotesService);
  private readonly saves = inject(NoteSavesService);
  private readonly tagsService = inject(TagsService);
  private readonly workspace = inject(WorkspaceService);
  private readonly errors = inject(ErrorService);
  private readonly locks = inject(LockService);
  private wanted: string | null = null;

  private readonly activeSignal = signal<Note | null>(null);
  readonly active = this.activeSignal.asReadonly();
  private readonly engaged = signal(false);
  private readonly summary = computed(() => {
    const id = this.active()?.id;
    return this.notes.summaries().find((n) => n.id === id);
  });
  readonly folder = computed(() => this.summary()?.folder ?? '');
  readonly updatedAt = computed(() => this.summary()?.updatedAt ?? this.active()?.updatedAt ?? '');
  readonly status = computed(() => this.saves.statusOf(this.active()?.id ?? ''));

  readonly lock = new EntityLockController(
    NOTE_KIND,
    computed(() => (this.lazyLock && !this.engaged() ? null : this.active())),
  );
  readonly editable = computed(() => (this.lazyLock && !this.engaged()) || this.lock.editable());

  // why: `lazyLock` claims the note on the first focus instead of on load — just
  //      having the list open must not turn the note read-only in another tab.
  constructor(private readonly lazyLock = false) {}

  async load(id: string): Promise<void> {
    this.wanted = id;
    try {
      const note = this.saves.unsaved(id) ?? (await this.notes.read(id));
      if (this.wanted !== id) return;
      this.engaged.set(false);
      this.activeSignal.set(note);
    } catch (e) {
      this.errors.report(e);
      if (this.wanted === id) this.activeSignal.set(null);
    }
  }

  clear(): void {
    this.wanted = null;
    this.activeSignal.set(null);
  }

  async engage(): Promise<void> {
    const shown = this.active();
    if (!this.lazyLock || !shown || this.engaged()) return;
    this.engaged.set(true);
    // why: claimed here too, not only by the controller's effect, so the very first
    //      keystroke already finds the note writable.
    void this.locks.acquire(NOTE_KIND, shown.id);
    try {
      const fresh = this.saves.unsaved(shown.id) ?? (await this.notes.read(shown.id));
      if (this.active() === shown && fresh.updatedAt !== shown.updatedAt) {
        this.activeSignal.set(fresh);
      }
    } catch (e) {
      this.errors.report(e);
    }
  }

  setTitle(title: string): void {
    this.patch(() => ({ title }));
  }

  setBody(body: JSONContent): void {
    this.patch(() => ({ body }));
  }

  setScheduledFor(scheduledFor: string | null): void {
    this.patch(() => ({ scheduledFor }));
  }

  removeTag(id: string): void {
    this.patch((n) => (n.tags.includes(id) ? { tags: n.tags.filter((t) => t !== id) } : null));
  }

  async addTag(label: string): Promise<void> {
    if (!this.active() || !this.lock.guardWrite()) return;
    try {
      await this.workspace.ensureWritable();
      const tag = await this.tagsService.touch(label);
      this.patch((n) => (n.tags.includes(tag.id) ? null : { tags: [...n.tags, tag.id] }));
    } catch (e) {
      this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
    }
  }

  private patch(change: (note: Note) => Partial<Note> | null): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    const diff = change(current);
    if (!diff) return;
    const next: Note = { ...current, ...diff };
    this.activeSignal.set(next);
    this.saves.schedule(next);
  }
}
