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
import { entitySlugSegment, extractEntityId } from '@core/routing/entity-slug';
import { TagsService } from '@core/tags/tags.service';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import type { EntitySaveStatus } from '@shared/entity-editor/entity-editor.component';
import { FolderActionDialogComponent } from '@shared/folder-action-dialog/folder-action-dialog.component';
import { IconComponent } from '@shared/icon/icon.component';
import { LockBannerComponent } from '@shared/lock-banner/lock-banner.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';

import { ListEditorPaneComponent } from '../components/list-editor-pane.component';
import type { ChalkLayer } from '@shared/chalk/chalk.types';
import { LIST_KIND, type List } from '../models/list.types';
import { ListsService } from '../services/lists.service';
import { registerListsChalkTutorial } from './lists-chalk.tutorial';
import { registerListsTutorial } from './lists.tutorial';

@Component({
  selector: 'mc-lists',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ConfirmDialogComponent,
    EmptyStateComponent,
    FolderActionDialogComponent,
    IconComponent,
    ListEditorPaneComponent,
    LockBannerComponent,
  ],
  templateUrl: './lists.container.html',
  styleUrl: './lists.container.css',
})
export class ListsContainer {
  readonly id = input<string | undefined>(undefined);

  private readonly listsService = inject(ListsService);
  private readonly autosave = inject(AutosaveService);
  private readonly workspace = inject(WorkspaceService);
  private readonly tagsService = inject(TagsService);
  private readonly router = inject(Router);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);

  protected readonly tags = this.tagsService.tags;
  protected readonly active = signal<List | null>(null);
  protected readonly summary = computed(() => {
    const id = this.active()?.id;
    return this.listsService.summaries().find((s) => s.id === id);
  });
  protected readonly status = signal<EntitySaveStatus>('saved');
  protected readonly lock = new EntityLockController(LIST_KIND, this.active);
  protected readonly confirm = new ConfirmController();
  protected readonly folders = new FolderActionsController(LIST_KIND);
  protected readonly creating = signal(false);

  constructor() {
    registerListsTutorial();
    registerListsChalkTutorial();
    effect(() => {
      const raw = this.id();
      const wanted = raw ? extractEntityId(raw) : undefined;
      const current = this.active();
      if (!wanted) {
        if (current) this.active.set(null);
        return;
      }
      if (current?.id === wanted) return;
      void this.loadList(wanted);
    });
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected async onCreateNew(): Promise<void> {
    if (this.creating()) return;
    this.creating.set(true);
    try {
      await this.workspace.ensureWritable();
      const list = await this.listsService.create();
      await this.router.navigate(['/lists', entitySlugSegment(list.title, list.id)]);
    } catch (e) {
      this.errors.report(this.withReauthIfNeeded(e));
    } finally {
      this.creating.set(false);
    }
  }

  protected onTitleChange(title: string): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    const next = { ...current, title };
    this.active.set(next);
    this.scheduleSave(next);
  }

  protected onChalkLayersChange(chalkLayers: readonly ChalkLayer[]): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    const next = { ...current, chalkLayers };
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
      await this.listsService.moveToFolder(id, folder);
    });
  }

  protected onDelete(): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    this.confirm.ask(
      {
        title: this.t('lists.confirm.delete.title'),
        message: this.t('lists.deleteConfirm').replace(
          '{title}',
          current.title || this.t('lists.untitledTitle'),
        ),
        confirmLabel: this.t('lists.confirm.delete.confirm'),
        cancelLabel: this.t('lists.confirm.cancel'),
        tone: 'danger',
      },
      async () => {
        try {
          await this.listsService.deleteToTrash(current.id);
          await this.autosave.clear(current.id);
          this.active.set(null);
          await this.router.navigate(['/lists']);
        } catch (e) {
          this.errors.report(e);
        }
      },
    );
  }

  private async loadList(id: string): Promise<void> {
    try {
      const list = await this.listsService.read(id);
      this.active.set(list);
      this.status.set('saved');
    } catch (e) {
      this.errors.report(e);
      this.active.set(null);
    }
  }

  private scheduleSave(list: List): void {
    this.status.set('unsaved');
    this.autosave.schedule<List>(list.id, LIST_KIND, () => list, {
      onFlush: async (payload) => {
        this.status.set('saving');
        try {
          await this.listsService.save(payload);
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
