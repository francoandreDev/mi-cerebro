import { computed, inject, signal } from '@angular/core';

import { AutosaveService } from '@core/autosave/autosave.service';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { FsLockService } from '@core/fs/fs-lock.service';
import { WorkspaceService } from '@core/fs/workspace.service';
import { EntityLockController } from '@core/locks/entity-lock.controller';

import {
  BOOK_KIND,
  type Book,
  type BookSaveStatus,
  type Chapter,
  type ChapterSummary,
} from '../models/book.types';
import { BooksService } from '../services/books.service';
import { rememberLastRead } from '../services/reading-position';

/** The open book and chapter, and everything the reader writes about them. */
export class ReaderStore {
  private readonly booksService = inject(BooksService);
  private readonly autosave = inject(AutosaveService);
  private readonly workspace = inject(WorkspaceService);
  private readonly fsLock = inject(FsLockService);
  private readonly errors = inject(ErrorService);

  private readonly bookSignal = signal<Book | null>(null);
  private readonly chaptersSignal = signal<readonly ChapterSummary[]>([]);
  private readonly chapterSignal = signal<Chapter | null>(null);
  private readonly statusSignal = signal<BookSaveStatus>('saved');
  private readonly loadingSignal = signal(true);
  readonly book = this.bookSignal.asReadonly();
  readonly chapters = this.chaptersSignal.asReadonly();
  readonly chapter = this.chapterSignal.asReadonly();
  readonly status = this.statusSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly lock = new EntityLockController(BOOK_KIND, this.book);

  readonly index = computed(() => {
    const id = this.chapter()?.id;
    return this.chapters().findIndex((c) => c.id === id);
  });
  readonly prev = computed(() => this.chapters()[this.index() - 1] ?? null);
  readonly next = computed(() =>
    this.index() < 0 ? null : (this.chapters()[this.index() + 1] ?? null),
  );
  readonly bookmarkBlockId = computed(() => {
    const bookmark = this.book()?.bookmark;
    return bookmark && bookmark.chapterId === this.chapter()?.id ? bookmark.blockId : null;
  });

  async load(bookId: string, chapterId: string): Promise<void> {
    this.loadingSignal.set(true);
    try {
      if (this.book()?.id !== bookId) {
        this.chapterSignal.set(null);
        this.bookSignal.set(await this.booksService.readBook(bookId));
        this.chaptersSignal.set(await this.booksService.listChapters(bookId));
      }
      this.chapterSignal.set(await this.booksService.readChapter(bookId, chapterId));
      this.statusSignal.set('saved');
      rememberLastRead(bookId, chapterId);
    } catch (e) {
      this.errors.report(e);
      this.chapterSignal.set(null);
    } finally {
      this.loadingSignal.set(false);
    }
  }

  patchChapter(change: Partial<Pick<Chapter, 'title' | 'body' | 'pageDrawings'>>): void {
    const current = this.chapter();
    if (!current || !this.lock.guardWrite()) return;
    const next = { ...current, ...change };
    this.chapterSignal.set(next);
    this.scheduleChapterSave(next);
  }

  // why: looking at a chapter measures its pages. With edits waiting the number
  //      travels with them; otherwise it is stored on its own, without marking the
  //      chapter as edited.
  async setPageCount(pageCount: number): Promise<void> {
    const current = this.chapter();
    if (!current || !this.lock.editable() || current.pageCount === pageCount) return;
    const next = { ...current, pageCount };
    this.chapterSignal.set(next);
    if (this.status() !== 'saved') return this.scheduleChapterSave(next);
    try {
      await this.fsLock.withLock(async () => {
        if (this.chapter() === next) await this.booksService.savePageCount(next);
      });
      await this.refreshChapters();
    } catch (cause) {
      console.warn('[books] page count not stored', cause);
    }
  }

  toggleBookmark(blockId: string): void {
    const book = this.book();
    const chapter = this.chapter();
    if (!book || !chapter || !this.lock.guardWrite()) return;
    const same = book.bookmark?.blockId === blockId;
    const next = { ...book, bookmark: same ? undefined : { chapterId: chapter.id, blockId } };
    this.bookSignal.set(next);
    this.scheduleBookSave(next);
  }

  async addChapter(): Promise<Chapter | null> {
    const book = this.book();
    if (!book || !this.lock.guardWrite()) return null;
    try {
      await this.workspace.ensureWritable();
      await this.autosave.flush(book.id);
      const chapter = await this.booksService.addChapter(book.id, '');
      this.bookSignal.set(await this.booksService.readBook(book.id));
      await this.refreshChapters();
      return chapter;
    } catch (e) {
      this.report(e);
      return null;
    }
  }

  report(error: unknown, retry?: () => void): void {
    this.errors.report(withReauthIfNeeded(error, () => this.workspace.reauthorize(), retry));
  }

  private async refreshChapters(): Promise<void> {
    const book = this.book();
    if (book) this.chaptersSignal.set(await this.booksService.listChapters(book.id));
  }

  // why: the stats in book.json move with every chapter save; only the bookmark is
  //      this change's to write.
  private scheduleBookSave(book: Book): void {
    this.autosave.schedule<Book>(book.id, BOOK_KIND, () => book, {
      onFlush: async (payload) => {
        try {
          const stored = await this.booksService.readBook(payload.id);
          await this.booksService.saveBook({ ...stored, bookmark: payload.bookmark });
          await this.autosave.clear(payload.id);
        } catch (e) {
          this.report(e, () => this.scheduleBookSave(payload));
        }
      },
    });
  }

  private scheduleChapterSave(chapter: Chapter): void {
    this.statusSignal.set('unsaved');
    this.autosave.schedule<Chapter>(chapter.id, BOOK_KIND, () => this.latest(chapter), {
      onFlush: async (payload) => {
        if (this.isOpen(payload)) this.statusSignal.set('saving');
        try {
          await this.settleSaved(payload, await this.booksService.saveChapter(payload));
        } catch (e) {
          this.report(e, () => this.scheduleChapterSave(payload));
          if (this.isOpen(payload)) this.statusSignal.set('unsaved');
        }
      },
    });
  }

  private async settleSaved(payload: Chapter, saved: Chapter): Promise<void> {
    // why: something typed while the file was being written is already waiting for its
    //      own save; clearing now would throw that one away.
    const typedMeanwhile = this.latest(payload) !== payload;
    if (!typedMeanwhile) await this.autosave.clear(payload.id);
    if (!this.isOpen(payload)) return;
    // why: the next save counts new words from these numbers, not from the ones the
    //      chapter had when it was opened.
    const { words, stats } = saved;
    this.chapterSignal.update((c) =>
      c ? { ...c, ...(words === undefined ? {} : { words }), ...(stats ? { stats } : {}) } : c,
    );
    if (!typedMeanwhile) this.statusSignal.set('saved');
    const stored = await this.booksService.readBook(payload.bookId);
    this.bookSignal.update((b) => (b?.id === stored.id ? { ...stored, bookmark: b.bookmark } : b));
    await this.refreshChapters();
  }

  private isOpen(chapter: Chapter): boolean {
    return this.chapter()?.id === chapter.id;
  }
  private latest(chapter: Chapter): Chapter {
    const open = this.chapter();
    return open?.id === chapter.id ? open : chapter;
  }
}
