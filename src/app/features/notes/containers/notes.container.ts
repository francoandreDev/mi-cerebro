import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';

import { AutosaveService } from '@core/autosave/autosave.service';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { FolderActionsController } from '@core/folders/folder-actions.controller';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { entitySlugSegment, extractEntityId } from '@core/routing/entity-slug';
import { TagsService } from '@core/tags/tags.service';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { FolderActionDialogComponent } from '@shared/folder-action-dialog/folder-action-dialog.component';
import { IconComponent } from '@shared/icon/icon.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';

import { NoteEditorPaneComponent } from '../components/note-editor-pane.component';
import { NOTE_KIND } from '../models/note.types';
import { NoteSavesService } from '../services/note-saves.service';
import { NotesService } from '../services/notes.service';
import { confirmNoteDelete } from './confirm-note-delete';
import { NoteEditSession } from './note-edit-session';
import { NoteLockBannerContainer } from './note-lock-banner.container';
import { registerNotesDraftsTutorial } from './notes-drafts.tutorial';
import { registerNotesEditorAdvancedTutorial } from './notes-editor-advanced.tutorial';

@Component({
  selector: 'mc-notes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ConfirmDialogComponent,
    EmptyStateComponent,
    FolderActionDialogComponent,
    IconComponent,
    NoteEditorPaneComponent,
    NoteLockBannerContainer,
  ],
  templateUrl: './notes.container.html',
  styleUrl: './notes.container.css',
})
export class NotesContainer {
  readonly id = input<string | undefined>(undefined);

  private readonly notesService = inject(NotesService);
  private readonly autosave = inject(AutosaveService);
  private readonly saves = inject(NoteSavesService);
  private readonly workspace = inject(WorkspaceService);
  private readonly router = inject(Router);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);

  protected readonly tags = inject(TagsService).tags;
  protected readonly session = new NoteEditSession();
  protected readonly creating = signal(false);
  protected readonly confirm = new ConfirmController();
  protected readonly folders = new FolderActionsController(NOTE_KIND);

  constructor() {
    registerNotesEditorAdvancedTutorial();
    registerNotesDraftsTutorial();
    effect(() => {
      const raw = this.id();
      const wanted = raw ? extractEntityId(raw) : undefined;
      const current = this.session.active();
      if (!wanted) {
        if (current) this.session.clear();
        return;
      }
      if (current?.id !== wanted) void this.session.load(wanted);
    });
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected async onCreateNote(): Promise<void> {
    if (this.creating()) return;
    this.creating.set(true);
    try {
      await this.workspace.ensureWritable();
      const note = await this.notesService.create();
      await this.router.navigate(['/notes', entitySlugSegment(note.title, note.id)]);
    } catch (e) {
      this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
    } finally {
      this.creating.set(false);
    }
  }

  protected onMove(id: string): void {
    this.folders.moveEntity(async (folder) => {
      await this.workspace.ensureWritable();
      await this.autosave.flush(id);
      await this.notesService.moveToFolder(id, folder);
    });
  }

  protected onDelete(): void {
    const current = this.session.active();
    if (!current || !this.session.lock.guardWrite()) return;
    confirmNoteDelete(this.confirm, this.i18n, current.title, async () => {
      try {
        await this.notesService.deleteToTrash(current.id);
        await this.saves.discard(current.id);
        this.session.clear();
        await this.router.navigate(['/notes']);
      } catch (e) {
        this.errors.report(e);
      }
    });
  }
}
