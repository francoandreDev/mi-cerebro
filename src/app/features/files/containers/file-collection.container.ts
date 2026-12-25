import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';

import { AutosaveService } from '@core/autosave/autosave.service';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { EntityLockController } from '@core/locks/entity-lock.controller';
import { TagsService } from '@core/tags/tags.service';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { ConnectionsPanelContainer } from '@shared/connections/connections-panel.container';
import { EntityFieldComponent } from '@shared/entity-editor/entity-field.component';
import { LockBannerComponent } from '@shared/lock-banner/lock-banner.component';
import { collectionMenu } from '@shared/menu-button/collection-menu';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';
import { TagChipComponent } from '@shared/tags/tag-chip.component';
import { TagPickerComponent } from '@shared/tags/tag-picker.component';
import { EditableTitleComponent } from '@shared/ui/editable-title.component';
import { SegmentedComponent } from '@shared/ui/segmented.component';
import { orderItems } from '@shared/utils/museum-asymmetry';
import { reorderById } from '@shared/utils/reorder';
import { triggerDownload } from '@shared/utils/trigger-download';

import { FileGridComponent } from '../components/file-grid.component';
import { FileListComponent } from '../components/file-list.component';
import { visibleItems } from '../models/collections.utils';
import {
  FILE_KIND,
  displayLabel,
  downloadName,
  type FileCollection,
} from '../models/file-collection.types';
import { FilesService } from '../services/files.service';
import { FilePreviewCache } from './file-preview-cache';
import { readFileView, writeFileView, type FileView } from './file-view';

type SaveStatus = 'saved' | 'saving' | 'unsaved';

const carriesFiles = (event: DragEvent): boolean =>
  Array.from(event.dataTransfer?.types ?? []).includes('Files');

// The open collection: its name, its files and everything that edits them.
@Component({
  selector: 'mc-file-collection',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(dragover)': 'onDragOver($event)',
    '(dragleave)': 'dropping.set(false)',
    '(drop)': 'onDrop($event)',
  },
  imports: [
    ConfirmDialogComponent,
    ConnectionsPanelContainer,
    EditableTitleComponent,
    EntityFieldComponent,
    FileGridComponent,
    FileListComponent,
    LockBannerComponent,
    MenuButtonComponent,
    SegmentedComponent,
    TagChipComponent,
    TagPickerComponent,
  ],
  templateUrl: './file-collection.container.html',
  styleUrl: './file-collection.container.css',
})
export class FileCollectionContainer {
  readonly id = input.required<string>();
  readonly folder = input('');
  /** Text of the page's search field; narrows the files shown. */
  readonly query = input('');
  // why: deleting takes this panel off the screen, so the page does it: an output of a
  //      destroyed component can no longer say it finished.
  readonly deleteConfirmed = output<string>();

  protected readonly entityKind = FILE_KIND;
  private readonly files = inject(FilesService);
  private readonly autosave = inject(AutosaveService);
  private readonly workspace = inject(WorkspaceService);
  private readonly tagsService = inject(TagsService);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);

  protected readonly tags = this.tagsService.tags;
  protected readonly active = signal<FileCollection | null>(null);
  private readonly status = signal<SaveStatus>('saved');
  protected readonly view = signal<FileView>(readFileView());
  protected readonly dataOpen = signal(false);
  protected readonly dropping = signal(false);
  protected readonly previews = new FilePreviewCache(this.files);
  protected readonly lock = new EntityLockController(FILE_KIND, this.active);
  protected readonly confirm = new ConfirmController();

  readonly writable = computed(() => this.active() !== null && this.lock.editable());

  protected readonly items = computed(() => {
    const c = this.active();
    return c ? visibleItems(orderItems(c.items, c.order), this.query()) : [];
  });
  protected readonly collectionTags = computed(() => {
    const ids = this.active()?.tags ?? [];
    return this.tags().filter((tag) => ids.includes(tag.id));
  });
  protected readonly statusLabel = computed(() => {
    if (!this.lock.editable()) return this.t('files.status.readonly');
    const status = this.status();
    return status === 'saved' ? '' : this.t(`files.status.${status}`);
  });
  protected readonly views = computed(() => [
    { value: 'list', label: this.t('files.view.list') },
    { value: 'cork', label: this.t('files.view.cork') },
  ]);
  protected readonly menuOptions = computed(() =>
    collectionMenu({
      t: (key, params) => this.t(key, params),
      dataOpen: this.dataOpen(),
      editable: this.lock.editable(),
      folders: this.files.folders(),
      currentFolder: this.folder(),
      deleteLabel: this.t('files.delete'),
      extra: this.view() === 'cork' ? [this.freeLayoutOption()] : [],
    }),
  );
  private readonly freeLayoutOption = computed<MenuOption>(() => ({
    key: 'free:',
    label: this.t(this.active()?.freeLayout ? 'files.items.freeModeOff' : 'files.items.freeModeOn'),
    icon: 'push-pin',
  }));

  constructor() {
    effect(() => {
      const id = this.id();
      untracked(() => void this.load(id));
    });
    inject(DestroyRef).onDestroy(() => this.previews.clear());
  }

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected setView(value: string): void {
    const view: FileView = value === 'cork' ? 'cork' : 'list';
    this.view.set(view);
    writeFileView(view);
  }

  protected onMenu(key: string): void {
    const at = key.indexOf(':');
    const action = key.slice(0, at);
    if (action === 'data') this.dataOpen.update((open) => !open);
    else if (action === 'free') {
      void this.write((c) => this.files.setFreeLayout(c.id, !c.freeLayout));
    } else if (action === 'move') {
      void this.write((c) => this.files.moveCollectionToFolder(c.id, key.slice(at + 1)));
    } else this.onDelete();
  }

  protected edit(change: Partial<Pick<FileCollection, 'title' | 'tags'>>): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    const next = { ...current, ...change };
    this.active.set(next);
    this.scheduleSave(next);
  }

  protected async onAddTag(label: string): Promise<void> {
    if (!this.lock.guardWrite()) return;
    try {
      await this.workspace.ensureWritable();
      const tag = await this.tagsService.touch(label);
      const tags = this.active()?.tags ?? [];
      if (!tags.includes(tag.id)) this.edit({ tags: [...tags, tag.id] });
    } catch (e) {
      this.report(e);
    }
  }

  protected onRemoveTag(id: string): void {
    this.edit({ tags: (this.active()?.tags ?? []).filter((t) => t !== id) });
  }

  reload(): Promise<void> {
    return this.load(this.id());
  }

  async addFiles(files: readonly File[]): Promise<void> {
    await this.write(async (c) => {
      for (const file of files) await this.files.addFile(c.id, file, file.name);
    });
  }

  protected onDragOver(event: DragEvent): void {
    if (!this.writable() || !carriesFiles(event)) return;
    event.preventDefault();
    this.dropping.set(true);
  }

  protected onDrop(event: DragEvent): void {
    this.dropping.set(false);
    if (!carriesFiles(event)) return;
    event.preventDefault();
    void this.addFiles(Array.from(event.dataTransfer?.files ?? []));
  }

  protected onRename(change: { readonly id: string; readonly name: string }): void {
    void this.write((c) => this.files.renameFile(c.id, change.id, change.name));
  }

  protected onItemMove(pos: { readonly id: string; readonly x: number; readonly y: number }): void {
    void this.write((c) => this.files.setItemPosition(c.id, pos.id, pos.x, pos.y));
  }

  protected onReorder(move: { readonly from: string; readonly to: string }): void {
    void this.write((c) => this.files.reorderFiles(c.id, reorderById(c.order, move.from, move.to)));
  }

  protected onSwap(itemId: string, delta: number): void {
    // why: neighbours are the ones on screen, which a search can make non-adjacent.
    const shown = this.items();
    const neighbour = shown[shown.findIndex((i) => i.id === itemId) + delta];
    if (!neighbour) return;
    // why: reordering always inserts *before* the target, so going down means
    //      bringing the neighbour up.
    this.onReorder(
      delta < 0 ? { from: itemId, to: neighbour.id } : { from: neighbour.id, to: itemId },
    );
  }

  protected onRemoveItem(itemId: string): void {
    const item = this.active()?.items.find((i) => i.id === itemId);
    if (!item || !this.lock.guardWrite()) return;
    this.confirm.ask(
      {
        title: this.t('files.confirm.deleteItem.title'),
        message: this.t('files.items.deleteConfirm', { name: displayLabel(item) }),
        confirmLabel: this.t('files.confirm.deleteItem.confirm'),
        cancelLabel: this.t('files.confirm.cancel'),
        tone: 'danger',
      },
      () => this.write((c) => this.files.removeFile(c.id, itemId)),
    );
  }

  protected async onDownload(itemId: string): Promise<void> {
    const current = this.active();
    const item = current?.items.find((i) => i.id === itemId);
    if (!current || !item) return;
    try {
      triggerDownload(await this.files.readBlob(current.id, itemId), downloadName(item));
    } catch (e) {
      this.errors.report(e);
    }
  }

  private onDelete(): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    this.confirm.ask(
      {
        title: this.t('files.confirm.deleteCollection.title'),
        message: this.t('files.deleteConfirm', {
          title: current.title || this.t('files.untitledTitle'),
        }),
        confirmLabel: this.t('files.confirm.deleteCollection.confirm'),
        cancelLabel: this.t('files.confirm.cancel'),
        tone: 'danger',
      },
      () => this.deleteConfirmed.emit(current.id),
    );
  }

  // why: a pending title or tag edit lives only in memory until autosave runs; saving
  //      it first keeps the re-read below from bringing the old text back.
  private async write(action: (current: FileCollection) => Promise<unknown>): Promise<void> {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    try {
      await this.workspace.ensureWritable();
      if (this.status() !== 'saved') await this.autosave.flush(current.id);
      await action(current);
      const next = await this.files.readCollection(current.id);
      if (this.active()?.id !== next.id) return;
      this.active.set(next);
      await this.previews.refresh(next);
    } catch (e) {
      this.report(e);
    }
  }

  private async load(id: string): Promise<void> {
    try {
      const collection = await this.files.readCollection(id);
      if (this.id() !== id) return;
      this.previews.clear();
      this.status.set('saved');
      this.active.set(collection);
      await this.previews.refresh(collection);
    } catch (e) {
      this.active.set(null);
      this.errors.report(e);
    }
  }

  private scheduleSave(collection: FileCollection): void {
    this.status.set('unsaved');
    this.autosave.schedule<FileCollection>(collection.id, FILE_KIND, () => collection, {
      onFlush: async (payload) => {
        this.status.set('saving');
        try {
          await this.files.saveCollection(payload);
          await this.autosave.clear(payload.id);
          this.status.set('saved');
        } catch (e) {
          this.report(e, () => this.scheduleSave(payload));
          this.status.set('unsaved');
        }
      },
    });
  }

  private report(error: unknown, retry?: () => void): void {
    this.errors.report(withReauthIfNeeded(error, () => this.workspace.reauthorize(), retry));
  }
}
