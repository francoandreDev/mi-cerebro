import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AutosaveService } from '@core/autosave/autosave.service';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { handleCreateFolder, openFolderActionDialog } from '@core/folders/folder-crud';
import { FoldersService } from '@core/folders/folders.service';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { RelationsService } from '@core/relations/relations.service';
import { entitySlugSegment, extractEntityId } from '@core/routing/entity-slug';
import { colorForId } from '@core/tags/tag.types';
import { TagsService } from '@core/tags/tags.service';
import { resolveTagColor } from '@core/theme/theme-palette';
import { ThemeService } from '@core/theme/theme.service';
import { FolderActionDialogComponent } from '@shared/folder-action-dialog/folder-action-dialog.component';
import { FolderActionDialogController } from '@shared/folder-action-dialog/folder-action-dialog.controller';
import { FolderBreadcrumbComponent } from '@shared/folder-breadcrumb/folder-breadcrumb.component';
import { IconComponent } from '@shared/icon/icon.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';
import { PageHeaderComponent } from '@shared/ui/page-header.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';

import {
  CollectionListComponent,
  type CollectionCard,
} from '../components/collection-list.component';
import { visibleCollections } from '../models/collections.utils';
import {
  FILE_KIND,
  formatBytes,
  type FileCollectionSummary,
} from '../models/file-collection.types';
import { FilesService } from '../services/files.service';
import { FileCollectionContainer } from './file-collection.container';
import { registerFilesFoldersTutorial } from './files-folders.tutorial';
import { registerFilesTutorial } from './files.tutorial';

@Component({
  selector: 'mc-files',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CollectionListComponent,
    EmptyStateComponent,
    FileCollectionContainer,
    FolderActionDialogComponent,
    FolderBreadcrumbComponent,
    IconComponent,
    PageHeaderComponent,
    RouterLink,
    TextFieldComponent,
  ],
  templateUrl: './files.container.html',
  styleUrl: './files.container.css',
})
export class FilesContainer {
  readonly id = input<string | undefined>(undefined);

  private readonly filesService = inject(FilesService);
  private readonly workspace = inject(WorkspaceService);
  private readonly tagsService = inject(TagsService);
  private readonly foldersService = inject(FoldersService);
  private readonly relations = inject(RelationsService);
  private readonly theme = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly autosave = inject(AutosaveService);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);

  protected readonly folderActionDialog = new FolderActionDialogController();
  protected readonly pane = viewChild(FileCollectionContainer);
  protected readonly query = signal('');
  protected readonly draggingId = signal<string | null>(null);

  protected readonly summaries = this.filesService.summaries;
  protected readonly allFolders = this.filesService.folders;
  protected readonly fileCount = computed(() =>
    this.summaries().reduce((sum, c) => sum + c.itemCount, 0),
  );

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  private readonly fromUrl = computed(() => {
    const raw = this.id();
    const id = raw ? extractEntityId(raw) : null;
    return this.summaries().find((c) => c.id === id) ?? null;
  });
  // why: links to a collection (search, connections, calendar) carry no folder, so
  //      the list follows the collection to wherever it lives.
  protected readonly currentFolder = computed(
    () => this.params().get('folder') ?? this.fromUrl()?.folder ?? '',
  );
  private readonly visible = computed(() =>
    visibleCollections(this.summaries(), this.currentFolder(), this.query()),
  );
  protected readonly selected = computed<FileCollectionSummary | null>(() => {
    const list = this.visible();
    const wanted = this.fromUrl();
    if (wanted && (this.query() === '' || list.includes(wanted))) return wanted;
    return list[0] ?? null;
  });
  // why: on a narrow screen only one column fits; searching brings the list back.
  protected readonly showsOne = computed(() => this.fromUrl() !== null && this.query() === '');

  protected readonly cards = computed<readonly CollectionCard[]>(() => {
    const linked = this.linkedIds();
    return this.visible().map((c) => ({
      id: c.id,
      title: c.title || this.t('files.untitledTitle'),
      summary: this.summaryOf(c),
      color: this.colorOf(c),
      link: this.linkTo(c.id, c.title),
      linked: linked.has(c.id),
    }));
  });
  private readonly linkedIds = computed(() => {
    const open = this.selected()?.id;
    const ids = new Set<string>();
    for (const { from, to } of this.relations.relations()) {
      if (from.kind !== FILE_KIND || to.kind !== FILE_KIND) continue;
      if (from.id === open) ids.add(to.id);
      if (to.id === open) ids.add(from.id);
    }
    return ids;
  });

  constructor() {
    registerFilesTutorial();
    registerFilesFoldersTutorial();
  }

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected async onCreateCollection(): Promise<void> {
    await this.attempt(async () => {
      const id = await this.createCollection();
      await this.router.navigate([...this.linkTo(id, '')]);
    });
  }

  protected async onPicked(field: HTMLInputElement): Promise<void> {
    const files = Array.from(field.files ?? []);
    field.value = '';
    if (files.length === 0) return;
    const open = this.selected();
    await this.attempt(async () => {
      if (open) await this.pane()?.addFiles(files);
      const id = open?.id ?? (await this.createCollection());
      if (!open) {
        for (const file of files) await this.filesService.addFile(id, file, file.name);
        // why: the pane opened on its own as soon as the collection existed, still empty.
        await this.pane()?.reload();
      }
      if (!this.fromUrl()) await this.router.navigate([...this.linkTo(id, open?.title ?? '')]);
    });
  }

  protected async onDelete(id: string): Promise<void> {
    const folder = this.currentFolder() || null;
    await this.attempt(async () => {
      await this.filesService.deleteCollectionToTrash(id);
      await this.autosave.clear(id);
      await this.router.navigate(['/files'], { queryParams: { folder } });
    });
  }

  protected onConnect(link: { readonly from: string; readonly to: string }): void {
    void this.attempt(() =>
      this.relations.create({
        from: { kind: FILE_KIND, id: link.from },
        to: { kind: FILE_KIND, id: link.to },
        origin: 'manual',
      }),
    );
  }

  protected onFolderDragOver(event: DragEvent): void {
    if (this.draggingId() !== null) event.preventDefault();
  }

  protected onFolderDrop(folder: string): void {
    const id = this.draggingId();
    this.draggingId.set(null);
    if (id !== null) {
      void this.attempt(() => this.filesService.moveCollectionToFolder(id, folder));
    }
  }

  protected onFolderNavigate(path: string): void {
    void this.router.navigate(['/files'], { queryParams: { folder: path || null } });
  }

  protected onCreateSubfolder(): void {
    handleCreateFolder(
      'file',
      this.foldersService,
      this.i18n,
      this.folderActionDialog,
      (e) => this.report(e),
      this.currentFolder(),
    );
  }

  protected onManageFolder(path: string): void {
    openFolderActionDialog(
      `file:${path}`,
      this.foldersService,
      this.i18n,
      this.folderActionDialog,
      (e) => this.report(e),
    );
  }

  private async createCollection(): Promise<string> {
    await this.workspace.ensureWritable();
    this.query.set('');
    return (await this.filesService.createCollection('', this.currentFolder())).id;
  }

  private linkTo(id: string, title: string): readonly string[] {
    return ['/files', entitySlugSegment(title, id, 'coleccion')];
  }

  private summaryOf(c: FileCollectionSummary): string {
    if (c.itemCount === 0) return this.t('files.collection.count.empty');
    const files =
      c.itemCount === 1
        ? this.t('files.collection.count.one')
        : this.t('files.collection.count.many', { count: c.itemCount });
    return this.t('files.collection.summary', { files, size: formatBytes(c.bytes, 0) });
  }

  // why: the first tag paints the binder; without tags its id picks a fixed color.
  private colorOf(c: FileCollectionSummary): string {
    const tag = c.tags.map((id) => this.tagsService.byId(id)).find((t) => t !== undefined);
    return tag ? resolveTagColor(this.theme.resolved(), tag) : colorForId(c.id);
  }

  private async attempt(action: () => Promise<unknown>): Promise<void> {
    try {
      await action();
    } catch (e) {
      this.report(e);
    }
  }

  private report(e: unknown): void {
    this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
  }
}
