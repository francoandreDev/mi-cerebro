import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { handleCreateFolder, openFolderActionDialog } from '@core/folders/folder-crud';
import { FoldersService } from '@core/folders/folders.service';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { entitySlugSegment } from '@core/routing/entity-slug';
import { TagsService } from '@core/tags/tags.service';
import { FolderActionDialogComponent } from '@shared/folder-action-dialog/folder-action-dialog.component';
import { FolderActionDialogController } from '@shared/folder-action-dialog/folder-action-dialog.controller';
import { FolderBreadcrumbComponent } from '@shared/folder-breadcrumb/folder-breadcrumb.component';
import { IconComponent } from '@shared/icon/icon.component';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';
import { PageHeaderComponent } from '@shared/ui/page-header.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';

import type { GallerySummary } from '../models/gallery.types';
import { GalleriesService } from '../services/galleries.service';
import { GallerySectionContainer } from './gallery-section.container';
import { registerImagesTutorial } from './images.tutorial';

type SortKey = 'recent' | 'title';

@Component({
  selector: 'mc-galleries-index',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    EmptyStateComponent,
    FolderActionDialogComponent,
    FolderBreadcrumbComponent,
    GallerySectionContainer,
    IconComponent,
    MenuButtonComponent,
    PageHeaderComponent,
    TextFieldComponent,
  ],
  templateUrl: './galleries-index.container.html',
  styleUrl: './galleries-index.container.css',
})
export class GalleriesIndexContainer {
  private readonly galleriesService = inject(GalleriesService);
  private readonly workspace = inject(WorkspaceService);
  private readonly tagsService = inject(TagsService);
  private readonly foldersService = inject(FoldersService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);

  protected readonly folderActionDialog = new FolderActionDialogController();

  protected readonly query = signal('');
  private readonly sortKey = signal<SortKey>('recent');
  private readonly tagFilter = signal('');

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  protected readonly currentFolder = computed(() => this.params().get('folder') ?? '');
  protected readonly allFolders = this.galleriesService.folders;

  protected readonly total = computed(() => this.galleriesService.summaries().length);
  protected readonly countLabel = computed(() =>
    this.total() === 1
      ? this.t('images.count.one')
      : this.t('images.count.many', { count: this.total() }),
  );

  protected readonly galleries = computed<readonly GallerySummary[]>(() => {
    const byTitle = this.sortKey() === 'title';
    return this.galleriesService
      .summaries()
      .filter((g) => this.matches(g))
      .sort(
        (a, b) =>
          (byTitle ? a.title.localeCompare(b.title, 'es') : 0) ||
          b.updatedAt.localeCompare(a.updatedAt),
      );
  });

  // why: with a filter on, the button says which one — otherwise missing galleries
  //      look like lost galleries.
  protected readonly filterLabel = computed(() => {
    const label = this.tagsService.byId(this.tagFilter())?.label;
    return label ? this.t('images.filter.tag', { label }) : this.t('images.filter.open');
  });
  protected readonly filterOptions = computed<readonly MenuOption[]>(() => {
    const sort = this.sortKey();
    const filter = this.tagFilter();
    const tags = this.tagsService.tags();
    const tagOptions: readonly MenuOption[] = [
      {
        key: 'tag:',
        label: this.t('images.index.tagFilter.all'),
        checked: filter === '',
        separator: true,
      },
      ...tags.map((tag) => ({
        key: `tag:${tag.id}`,
        label: tag.label,
        checked: filter === tag.id,
      })),
    ];
    return [
      { key: 'sort:recent', label: this.t('images.index.sort.recent'), checked: sort === 'recent' },
      { key: 'sort:title', label: this.t('images.index.sort.title'), checked: sort === 'title' },
      ...(tags.length > 0 ? tagOptions : []),
      { key: 'folder:', label: this.t('media.newFolder'), icon: 'folder-plus', separator: true },
    ];
  });

  constructor() {
    registerImagesTutorial();
  }

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected onFilter(key: string): void {
    const [action, value = ''] = key.split(':');
    if (action === 'sort') this.sortKey.set(value === 'title' ? 'title' : 'recent');
    else if (action === 'tag') this.tagFilter.set(value);
    else this.onCreateSubfolder();
  }

  protected async createGallery(): Promise<void> {
    try {
      await this.workspace.ensureWritable();
      const gallery = await this.galleriesService.createGallery('', this.currentFolder());
      await this.router.navigate([
        '/images',
        entitySlugSegment(gallery.title, gallery.id, 'galeria'),
      ]);
    } catch (e) {
      this.report(e);
    }
  }

  protected onFolderNavigate(path: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { folder: path || null },
      queryParamsHandling: 'merge',
    });
  }

  protected onCreateSubfolder(): void {
    handleCreateFolder(
      'image',
      this.foldersService,
      this.i18n,
      this.folderActionDialog,
      (e) => this.report(e),
      this.currentFolder(),
    );
  }

  protected onManageFolder(path: string): void {
    openFolderActionDialog(
      `image:${path}`,
      this.foldersService,
      this.i18n,
      this.folderActionDialog,
      (e) => this.report(e),
    );
  }

  // why: a search looks everywhere; the folder only narrows plain browsing.
  private matches(gallery: GallerySummary): boolean {
    const tag = this.tagFilter();
    if (tag !== '' && !gallery.tags.includes(tag)) return false;
    const q = this.query().trim().toLowerCase();
    if (q === '') return tag !== '' || gallery.folder === this.currentFolder();
    const labels = gallery.tags.map((id) => this.tagsService.byId(id)?.label ?? '');
    return [gallery.title, ...labels].some((text) => text.toLowerCase().includes(q));
  }

  private report(e: unknown): void {
    this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
  }
}
