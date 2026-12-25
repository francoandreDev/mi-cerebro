import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import type { JSONContent } from '@tiptap/core';

import { AutosaveService } from '@core/autosave/autosave.service';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { FolderActionsController } from '@core/folders/folder-actions.controller';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { EntityLockController } from '@core/locks/entity-lock.controller';
import { extractEntityId } from '@core/routing/entity-slug';
import { TagsService } from '@core/tags/tags.service';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import type { EntitySaveStatus } from '@shared/entity-editor/entity-editor.component';
import { FolderActionDialogComponent } from '@shared/folder-action-dialog/folder-action-dialog.component';
import { LockBannerComponent } from '@shared/lock-banner/lock-banner.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';

import { WritingEditorPaneComponent } from '../components/writing-editor-pane.component';
import { WRITING_KIND, type Writing } from '../models/writing.types';
import { WritingsService } from '../services/writings.service';

const LAYERS = '[role="dialog"], [role="alertdialog"], [role="menu"], dialog[open]';
const layerOpen = (): boolean =>
  [...document.querySelectorAll(LAYERS)].some((el) => el.checkVisibility());

@Component({
  selector: 'mc-writings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ConfirmDialogComponent,
    EmptyStateComponent,
    FolderActionDialogComponent,
    LockBannerComponent,
    WritingEditorPaneComponent,
  ],
  templateUrl: './writings.container.html',
  styleUrl: './writings.container.css',
  host: { '(document:keydown.escape)': 'onEscape($event)' },
})
export class WritingsContainer {
  readonly id = input<string | undefined>(undefined);

  private readonly writingsService = inject(WritingsService);
  private readonly autosave = inject(AutosaveService);
  private readonly workspace = inject(WorkspaceService);
  private readonly tagsService = inject(TagsService);
  private readonly router = inject(Router);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);

  protected readonly tags = this.tagsService.tags;
  protected readonly active = signal<Writing | null>(null);
  protected readonly summary = computed(() => {
    const id = this.active()?.id;
    return this.writingsService.summaries().find((w) => w.id === id);
  });
  protected readonly status = signal<EntitySaveStatus>('saved');
  protected readonly lock = new EntityLockController(WRITING_KIND, this.active);
  protected readonly confirm = new ConfirmController();
  protected readonly folders = new FolderActionsController(WRITING_KIND);

  constructor() {
    effect(() => {
      const raw = this.id();
      const wanted = raw ? extractEntityId(raw) : undefined;
      const current = this.active();
      if (!wanted) {
        if (current) this.active.set(null);
        return;
      }
      if (current?.id === wanted) return;
      void this.loadWriting(wanted);
    });
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected onEscape(event: Event): void {
    // why: Escape closes whatever is on top first; only then does it leave the page.
    if (event.defaultPrevented || layerOpen()) return;
    const target = event.target as HTMLElement | null;
    if (target && target.closest('.ProseMirror, input, textarea, select')) return;
    event.preventDefault();
    void this.router.navigate(['/writings']);
  }

  protected onTitleChange(title: string): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    const next = { ...current, title };
    this.active.set(next);
    this.scheduleSave(next);
  }

  protected onBodyChange(body: JSONContent): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    const next = { ...current, body };
    this.active.set(next);
    this.scheduleSave(next);
  }

  protected onDeadlineChange(deadline: string | null): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    const reminder =
      deadline === null && current.reminder.enabled
        ? { ...current.reminder, enabled: false }
        : current.reminder;
    const next = { ...current, deadline, reminder };
    this.active.set(next);
    this.scheduleSave(next);
  }

  protected onReminderEnabledChange(enabled: boolean): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    const next = { ...current, reminder: { ...current.reminder, enabled } };
    this.active.set(next);
    this.scheduleSave(next);
  }

  protected async onAddTag(label: string): Promise<void> {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    try {
      await this.workspace.ensureWritable();
      const tag = await this.tagsService.touch(label);
      if (current.tags.includes(tag.id)) return;
      const next = { ...current, tags: [...current.tags, tag.id] };
      this.active.set(next);
      this.scheduleSave(next);
    } catch (e) {
      this.errors.report(this.withReauthIfNeeded(e));
    }
  }

  protected onRemoveTag(id: string): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    if (!current.tags.includes(id)) return;
    const next = { ...current, tags: current.tags.filter((t) => t !== id) };
    this.active.set(next);
    this.scheduleSave(next);
  }

  protected onMove(id: string): void {
    this.folders.moveEntity(async (folder) => {
      await this.workspace.ensureWritable();
      await this.autosave.flush(id);
      await this.writingsService.moveToFolder(id, folder);
    });
  }

  protected onDelete(): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    this.confirm.ask(
      {
        title: this.t('writings.confirm.delete.title'),
        message: this.t('writings.deleteConfirm').replace(
          '{title}',
          current.title || this.t('writings.untitledTitle'),
        ),
        confirmLabel: this.t('writings.confirm.delete.confirm'),
        cancelLabel: this.t('writings.confirm.cancel'),
        tone: 'danger',
      },
      async () => {
        try {
          await this.writingsService.deleteToTrash(current.id);
          await this.autosave.clear(current.id);
          this.active.set(null);
          await this.router.navigate(['/writings']);
        } catch (e) {
          this.errors.report(e);
        }
      },
    );
  }

  private async loadWriting(id: string): Promise<void> {
    try {
      const writing = await this.writingsService.read(id);
      this.active.set(writing);
      this.status.set('saved');
    } catch (e) {
      this.errors.report(e);
      this.active.set(null);
    }
  }

  private scheduleSave(writing: Writing): void {
    this.status.set('unsaved');
    this.autosave.schedule<Writing>(writing.id, WRITING_KIND, () => writing, {
      onFlush: async (payload) => {
        this.status.set('saving');
        try {
          await this.writingsService.save(payload);
          await this.autosave.clear(payload.id);
          this.status.set('saved');
        } catch (e) {
          this.errors.report(this.withReauthIfNeeded(e, () => this.scheduleSave(payload)));
          this.status.set('unsaved');
        }
      },
    });
  }

  private withReauthIfNeeded(error: unknown, retry?: () => void): unknown {
    return withReauthIfNeeded(error, () => this.workspace.reauthorize(), retry);
  }
}
