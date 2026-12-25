import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { ImageReaderService } from '@core/images/image-reader.service';
import { entitySlugSegment, extractEntityId } from '@core/routing/entity-slug';
import { SettingsService } from '@core/settings/settings.service';
import { TagsService } from '@core/tags/tags.service';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { MenuItemComponent } from '@shared/editor/menu-item.component';
import { MoreMenuComponent } from '@shared/editor/more-menu.component';
import { entityCrumbs } from '@shared/entity-editor/entity-crumbs';
import { IconComponent } from '@shared/icon/icon.component';
import { LockBannerComponent } from '@shared/lock-banner/lock-banner.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';
import { triggerDownload } from '@shared/utils/trigger-download';

import {
  BookCoverComponent,
  type BookFace,
  type ResumeAction,
} from '../components/book-cover.component';
import { ChapterRowComponent } from '../components/chapter-row.component';
import { bookToMarkdown, buildImageResolver, markdownFilename } from '../services/book-export.util';
import { BooksService } from '../services/books.service';
import { loadLastRead, resumePoint } from '../services/reading-position';
import { registerBooksChapterIndexTutorial } from './books-chapter-index.tutorial';
import { folderLabel } from './bookshelf-projections';
import { OpenBookStore } from './open-book.store';

@Component({
  selector: 'mc-book-open',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    BookCoverComponent,
    ChapterRowComponent,
    ConfirmDialogComponent,
    EmptyStateComponent,
    IconComponent,
    LockBannerComponent,
    MenuItemComponent,
    MoreMenuComponent,
    RouterLink,
  ],
  templateUrl: './book-open.container.html',
  styleUrl: './book-open.container.css',
  host: { class: 'mc-page' },
})
export class BookOpenContainer {
  readonly id = input<string | undefined>(undefined);

  private readonly booksService = inject(BooksService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);
  private readonly imageReader = inject(ImageReaderService);

  protected readonly tags = inject(TagsService).tags;
  protected readonly authorBio = inject(SettingsService).authorBio;
  protected readonly store = new OpenBookStore();
  protected readonly lock = this.store.lock;
  protected readonly confirm = new ConfirmController();
  protected readonly face = signal<BookFace>('front');

  private readonly folder = computed(() => {
    const id = this.store.book()?.id;
    return this.booksService.summaries().find((s) => s.id === id)?.folder ?? '';
  });
  protected readonly crumbs = computed(() => {
    const crumbs = entityCrumbs(this.t('books.title'), '/books', this.folder());
    if (crumbs.length > 1) return crumbs;
    return [...crumbs, { label: this.t('books.shelf.unshelved'), link: ['/books'] }];
  });
  protected readonly otherShelves = computed(() =>
    ['', ...this.booksService.folders()]
      .filter((folder) => folder !== this.folder())
      .map((folder) => ({
        folder,
        label: this.t('books.open.moveTo', {
          name: folderLabel(folder, this.t('books.shelf.unshelved')),
        }),
      })),
  );
  protected readonly statusKey = computed(() =>
    this.lock.editable() ? this.store.status() : ('readonly' as const),
  );
  protected readonly bookmarkId = computed(() => this.store.book()?.bookmark?.chapterId ?? null);

  protected readonly summary = computed(() => {
    const chapters = this.store.chapters();
    if (chapters.length === 0) return this.t('books.open.noChapters');
    const pages = chapters.reduce((sum, c) => sum + c.pageCount, 0);
    const words = chapters.reduce((sum, c) => sum + c.words, 0);
    return [
      this.count('books.chapters.countOne', 'books.chapters.countMany', chapters.length),
      this.count('books.pages.one', 'books.pages.many', pages),
      this.count('books.words.one', 'books.words.many', words),
    ].join(', ');
  });

  protected readonly resume = computed<ResumeAction | null>(() => {
    const book = this.store.book();
    const chapters = this.store.chapters();
    const first = chapters[0];
    if (!book || !first) return null;
    const point = resumePoint(
      { id: book.id, chapters, bookmarkChapterId: this.bookmarkId() },
      loadLastRead(),
    );
    if (!point) return { chapterId: first.id, label: this.t('books.open.start') };
    const title = point.chapter.title || this.t('books.chapters.untitled');
    return { chapterId: point.chapter.id, label: this.t('books.open.resume', { title }) };
  });

  constructor() {
    registerBooksChapterIndexTutorial();
    effect(() => {
      const raw = this.id();
      if (!raw) return;
      const wanted = extractEntityId(raw);
      if (untracked(this.store.book)?.id === wanted) return;
      this.face.set('front');
      void this.store.load(wanted);
    });
  }

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }
  private count(one: TranslationKey, many: TranslationKey, n: number): string {
    return this.t(n === 1 ? one : many, { count: n.toLocaleString('es-AR') });
  }

  protected openChapter(chapterId: string): void {
    const book = this.store.book();
    if (!book) return;
    const title = this.store.chapters().find((c) => c.id === chapterId)?.title ?? '';
    void this.router.navigate([
      '/books',
      entitySlugSegment(book.title, book.id, 'libro'),
      entitySlugSegment(title, chapterId, 'capitulo'),
    ]);
  }

  protected async onAddChapter(): Promise<void> {
    const chapter = await this.store.addChapter();
    if (chapter) this.openChapter(chapter.id);
  }

  protected onRemoveChapter(chapterId: string, title: string): void {
    if (!this.lock.guardWrite()) return;
    this.confirm.ask(
      {
        title: this.t('books.confirm.deleteChapter.title'),
        message: this.t('books.chapters.deleteConfirm', {
          title: title || this.t('books.chapters.untitled'),
        }),
        confirmLabel: this.t('books.confirm.deleteChapter.confirm'),
        cancelLabel: this.t('books.confirm.cancel'),
        tone: 'danger',
      },
      () => this.store.removeChapter(chapterId),
    );
  }

  protected onDeleteBook(): void {
    const book = this.store.book();
    if (!book || !this.lock.guardWrite()) return;
    this.confirm.ask(
      {
        title: this.t('books.confirm.deleteBook.title'),
        message: this.t('books.deleteConfirm', {
          title: book.title || this.t('books.untitledTitle'),
        }),
        confirmLabel: this.t('books.confirm.deleteBook.confirm'),
        cancelLabel: this.t('books.confirm.cancel'),
        tone: 'danger',
      },
      async () => {
        if (await this.store.trash()) await this.router.navigate(['/books']);
      },
    );
  }

  protected async onDuplicate(): Promise<void> {
    const copy = await this.store.duplicate();
    if (!copy) return;
    await this.router.navigate(['/books', entitySlugSegment(copy.title, copy.id, 'libro')]);
  }

  protected async onExport(): Promise<void> {
    const book = this.store.book();
    if (!book) return;
    try {
      const chapters = await this.booksService.readAllChaptersOrdered(book.id);
      const bodies = chapters.map((c) => c.body);
      const resolveImage = await buildImageResolver(this.imageReader, bodies);
      const untitled = this.t('books.chapters.untitled');
      const md = bookToMarkdown(book, chapters, untitled, resolveImage);
      const name = markdownFilename(book.title || this.t('books.untitledTitle'), 'libro');
      triggerDownload(new Blob([md], { type: 'text/markdown' }), name);
    } catch (e) {
      this.store.report(e);
    }
  }
}
