import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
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
import { FolderActionDialogComponent } from '@shared/folder-action-dialog/folder-action-dialog.component';
import { FolderActionDialogController } from '@shared/folder-action-dialog/folder-action-dialog.controller';
import { IconComponent } from '@shared/icon/icon.component';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';
import { PageHeaderComponent } from '@shared/ui/page-header.component';
import { SegmentedComponent } from '@shared/ui/segmented.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';

import { BookCatalogOverlayComponent } from '../components/book-catalog-overlay.component';
import { BookshelfListComponent } from '../components/bookshelf-list.component';
import { BookshelfShelfComponent, type ShelfAction } from '../components/bookshelf-shelf.component';
import { BookshelfTreeComponent } from '../components/bookshelf-tree.component';
import { ContinueReadingComponent } from '../components/continue-reading.component';
import type { BookSummary, ChapterRef } from '../models/book.types';
import { BooksService } from '../services/books.service';
import { bookToResume, loadLastRead } from '../services/reading-position';
import { readDragId, shelfDropTarget, slotDropTarget, type MoveTarget } from './bookshelf-dnd';
import {
  DENSITY_KEY,
  MODE_KEY,
  loadDensity,
  loadMode,
  loadPinnedFolders,
  savePinnedFolders,
  wireBfcacheReset,
  type ShelfViewMode,
} from './bookshelf-prefs';
import {
  buildShelves,
  chapterHits,
  filterBooks,
  folderLabel,
  isInsideFolder,
} from './bookshelf-projections';
import { registerBooksFoldersTutorial } from './books-folders.tutorial';
import { registerBooksTutorial } from './books.tutorial';

const MAX_HITS = 8;
// why: matches the mc-book-out animation, so the route changes as the book fades.
const TAKE_OUT_MS = 400;

@Component({
  selector: 'mc-bookshelf',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    BookCatalogOverlayComponent,
    BookshelfListComponent,
    BookshelfShelfComponent,
    BookshelfTreeComponent,
    ContinueReadingComponent,
    EmptyStateComponent,
    FolderActionDialogComponent,
    IconComponent,
    MenuButtonComponent,
    PageHeaderComponent,
    SegmentedComponent,
    TextFieldComponent,
  ],
  templateUrl: './bookshelf.container.html',
  styleUrl: './bookshelf.container.css',
  host: { class: 'mc-page' },
})
export class BookshelfContainer {
  private readonly booksService = inject(BooksService);
  private readonly foldersService = inject(FoldersService);
  private readonly workspace = inject(WorkspaceService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);

  protected readonly folderActionDialog = new FolderActionDialogController();
  protected readonly summaries = this.booksService.summaries;
  protected readonly folders = this.booksService.folders;

  protected readonly query = signal('');
  protected readonly mode = signal<ShelfViewMode>(loadMode());
  protected readonly density = signal(loadDensity());
  protected readonly pinnedFolders = signal(loadPinnedFolders());
  protected readonly catalogOpen = signal(false);
  protected readonly opening = signal<string | null>(null);
  protected readonly draggingId = signal<string | null>(null);

  protected readonly modes = [
    { value: 'shelf', label: this.t('books.shelf.mode.shelf') },
    { value: 'list', label: this.t('books.shelf.mode.list') },
    { value: 'tree', label: this.t('books.shelf.mode.tree') },
  ];
  protected readonly shelfOptions = computed<readonly MenuOption[]>(() => [
    { key: 'new-shelf', label: this.t('books.shelf.new'), icon: 'folder-plus' },
    {
      key: 'density',
      label: this.t('books.shelf.densityCompact'),
      checked: this.density() === 'compact',
      separator: true,
    },
  ]);

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  protected readonly currentFolder = computed(() => this.params().get('folder') ?? '');

  /** The whole library, whatever is being searched: feeds the catalog. */
  protected readonly allShelves = computed(() => this.shelvesOf(this.summaries()));
  protected readonly visibleBooks = computed(() =>
    filterBooks(this.summaries(), this.query()).filter((b) =>
      isInsideFolder(b.folder, this.currentFolder()),
    ),
  );
  protected readonly shownShelves = computed(() => {
    const searching = this.query().trim() !== '';
    return this.shelvesOf(this.visibleBooks()).filter(
      (s) => isInsideFolder(s.folder, this.currentFolder()) && (!searching || s.books.length > 0),
    );
  });
  protected readonly hits = computed(() =>
    chapterHits(this.visibleBooks(), this.query()).slice(0, MAX_HITS),
  );
  protected readonly resume = computed(() => bookToResume(this.summaries(), loadLastRead()));

  constructor() {
    registerBooksTutorial();
    registerBooksFoldersTutorial();
    effect(() => localStorage.setItem(DENSITY_KEY, this.density()));
    effect(() => localStorage.setItem(MODE_KEY, this.mode()));
    effect(() => savePinnedFolders(this.pinnedFolders()));
    inject(DestroyRef).onDestroy(
      wireBfcacheReset(() => {
        this.query.set('');
        this.draggingId.set(null);
        this.opening.set(null);
      }),
    );
  }

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }
  protected shelfLabel(folder: string): string {
    return folderLabel(folder, this.t('books.shelf.unshelved'));
  }
  private shelvesOf(books: readonly BookSummary[]) {
    return buildShelves(
      books,
      this.folders(),
      this.pinnedFolders(),
      this.t('books.shelf.unshelved'),
    );
  }

  protected setMode(mode: string): void {
    this.mode.set(mode as ShelfViewMode);
  }
  protected openCatalog(): void {
    this.catalogOpen.set(true);
  }
  protected onCatalogSelect(id: string): void {
    this.catalogOpen.set(false);
    const book = this.summaries().find((s) => s.id === id);
    if (book) this.goToBook(book);
  }
  protected takeOut(book: BookSummary): void {
    if (this.opening() !== null) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return this.goToBook(book);
    this.opening.set(book.id);
    window.setTimeout(() => this.goToBook(book), TAKE_OUT_MS);
  }
  protected goToBook(book: BookSummary): void {
    void this.router.navigate(['/books', entitySlugSegment(book.title, book.id, 'libro')]);
  }
  protected openChapter(book: BookSummary, chapter: ChapterRef): void {
    void this.router.navigate([
      '/books',
      entitySlugSegment(book.title, book.id, 'libro'),
      entitySlugSegment(chapter.title, chapter.id, 'capitulo'),
    ]);
  }
  protected async createBook(folder: string): Promise<void> {
    try {
      await this.workspace.ensureWritable();
      const book = await this.booksService.createBook('', folder);
      await this.router.navigate(['/books', entitySlugSegment(book.title, book.id, 'libro')]);
    } catch (e) {
      this.report(e);
    }
  }

  // ---- Shelves -------------------------------------------------------------
  protected onShelfOption(key: string): void {
    if (key === 'density') this.density.update((d) => (d === 'normal' ? 'compact' : 'normal'));
    else {
      handleCreateFolder(
        'book',
        this.foldersService,
        this.i18n,
        this.folderActionDialog,
        (e) => this.report(e),
        this.currentFolder(),
      );
    }
  }
  protected onShelfAction(folder: string, action: ShelfAction): void {
    if (action === 'open') this.onFolderNavigate(folder);
    else if (action === 'new') void this.createBook(folder);
    else if (action === 'pin') this.toggleFolderPin(folder);
    else {
      openFolderActionDialog(
        `book:${folder}`,
        this.foldersService,
        this.i18n,
        this.folderActionDialog,
        (e) => this.report(e),
      );
    }
  }
  protected toggleFolderPin(folder: string): void {
    this.pinnedFolders.update((prev) => {
      const next = new Set(prev);
      if (!next.delete(folder)) next.add(folder);
      return next;
    });
  }
  protected onFolderNavigate(path: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { folder: path || null },
      queryParamsHandling: 'merge',
    });
  }
  protected onTreeOpenFolder(folder: string): void {
    this.mode.set('shelf');
    this.onFolderNavigate(folder);
  }

  // ---- Drag and drop -------------------------------------------------------
  protected onDragStart(id: string, event: DragEvent): void {
    if (!event.dataTransfer) return;
    event.dataTransfer.setData('text/plain', id);
    event.dataTransfer.effectAllowed = 'move';
    this.draggingId.set(id);
  }
  protected onDropOnBook(targetId: string, event: DragEvent): Promise<void> {
    return this.drop(event, (id) =>
      id === targetId ? null : slotDropTarget(this.summaries(), targetId, id),
    );
  }
  protected onDropOnFolder(folder: string, event: DragEvent): Promise<void> {
    return this.drop(event, (id) => shelfDropTarget(this.summaries(), folder, id));
  }
  private async drop(event: DragEvent, resolve: (id: string) => MoveTarget | null): Promise<void> {
    event.preventDefault();
    const id = readDragId(event, this.draggingId());
    this.draggingId.set(null);
    const target = id === null ? null : resolve(id);
    const dragged = this.summaries().find((s) => s.id === id);
    if (!target || !dragged) return;
    try {
      if (dragged.folder !== target.folder) {
        await this.booksService.moveBookToFolder(dragged.id, target.folder);
      }
      await this.booksService.setPosition(dragged.id, target.position);
    } catch (e) {
      this.report(e);
    }
  }

  private report(e: unknown): void {
    this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
  }
}
