import { DestroyRef, effect, inject, signal, untracked } from '@angular/core';

import { AutosaveService } from '@core/autosave/autosave.service';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import { EntityLockController } from '@core/locks/entity-lock.controller';
import { TagsService } from '@core/tags/tags.service';

import {
  BOOK_KIND,
  type Book,
  type BookSaveStatus,
  type Chapter,
  type ChapterSummary,
} from '../models/book.types';
import { BookImagesService } from '../services/book-images.service';
import { BooksService } from '../services/books.service';
import { BookPhotos } from './book-photos';

/** State and writes of the book on screen; the container keeps the view and the navigation. */
export class OpenBookStore {
  private readonly booksService = inject(BooksService);
  private readonly images = inject(BookImagesService);
  private readonly autosave = inject(AutosaveService);
  private readonly workspace = inject(WorkspaceService);
  private readonly tagsService = inject(TagsService);
  private readonly errors = inject(ErrorService);

  private readonly bookSignal = signal<Book | null>(null);
  private readonly chaptersSignal = signal<readonly ChapterSummary[]>([]);
  private readonly statusSignal = signal<BookSaveStatus>('saved');
  private readonly loadingSignal = signal(true);
  readonly book = this.bookSignal.asReadonly();
  readonly chapters = this.chaptersSignal.asReadonly();
  readonly status = this.statusSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly lock = new EntityLockController(BOOK_KIND, this.book);
  readonly photos = new BookPhotos(this.book, this.chapters);
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
    // why: coming back from the reader, its last save can land after this page read
    //      the chapters; the shelf's summary tells when the numbers moved.
    effect(() => {
      const id = this.book()?.id;
      const refs = this.booksService.summaries().find((s) => s.id === id)?.chapters;
      if (!id || !refs || untracked(this.loading)) return;
      const shown = untracked(this.chapters);
      const moved = refs.some((r) => {
        const own = shown.find((c) => c.id === r.id);
        return own !== undefined && (own.words !== r.words || own.title !== r.title);
      });
      if (moved) void this.booksService.listChapters(id).then((c) => this.chaptersSignal.set(c));
    });
  }

  async load(id: string): Promise<void> {
    this.loadingSignal.set(true);
    try {
      this.bookSignal.set(await this.booksService.readBook(id));
      this.statusSignal.set('saved');
      this.chaptersSignal.set(await this.booksService.listChapters(id));
    } catch (e) {
      this.errors.report(e);
      this.bookSignal.set(null);
      this.chaptersSignal.set([]);
    } finally {
      this.loadingSignal.set(false);
    }
  }

  patch(change: Partial<Pick<Book, 'title' | 'subtitle' | 'synopsis' | 'tags'>>): void {
    const current = this.book();
    if (!current || !this.lock.guardWrite()) return;
    const next = { ...current, ...change };
    this.bookSignal.set(next);
    this.scheduleSave(next);
  }

  async addTag(label: string): Promise<void> {
    await this.write(async () => {
      const tag = await this.tagsService.touch(label);
      const tags = this.book()?.tags ?? [];
      if (!tags.includes(tag.id)) this.patch({ tags: [...tags, tag.id] });
    });
  }
  removeTag(id: string): void {
    this.patch({ tags: (this.book()?.tags ?? []).filter((t) => t !== id) });
  }

  async setFace(face: 'cover' | 'back', file: File): Promise<void> {
    await this.write(async (book) => {
      await this.flush();
      this.bookSignal.set(await this.images.setFace(book.id, face, file, file.name));
    });
  }
  async clearFace(face: 'cover' | 'back'): Promise<void> {
    await this.write(async (book) => {
      await this.flush();
      this.bookSignal.set(await this.images.clearFace(book.id, face));
    });
  }

  async addChapter(): Promise<Chapter | null> {
    return this.write(async (book) => {
      await this.flush();
      const chapter = await this.booksService.addChapter(book.id, '');
      await this.reload(book.id);
      return chapter;
    });
  }
  async moveChapter(chapterId: string, delta: -1 | 1): Promise<void> {
    await this.write(async (book) => {
      const from = book.order.indexOf(chapterId);
      const to = from + delta;
      if (from < 0 || to < 0 || to >= book.order.length) return;
      const order = [...book.order];
      order.splice(to, 0, ...order.splice(from, 1));
      await this.flush();
      await this.booksService.reorderChapters(book.id, order);
      await this.reload(book.id);
    });
  }
  async removeChapter(chapterId: string): Promise<void> {
    await this.write(async (book) => {
      await this.flush();
      await this.booksService.removeChapter(book.id, chapterId);
      await this.autosave.clear(chapterId);
      await this.reload(book.id);
    });
  }
  async setChapterImage(chapterId: string, file: File): Promise<void> {
    await this.write(async (book) => {
      await this.images.setChapterImage(book.id, chapterId, file, file.name);
      this.chaptersSignal.set(await this.booksService.listChapters(book.id));
    });
  }
  async clearChapterImage(chapterId: string): Promise<void> {
    await this.write(async (book) => {
      await this.images.clearChapterImage(book.id, chapterId);
      this.chaptersSignal.set(await this.booksService.listChapters(book.id));
    });
  }

  async moveToShelf(folder: string): Promise<void> {
    await this.write(async (book) => {
      await this.flush();
      await this.booksService.moveBookToFolder(book.id, folder);
    });
  }
  async duplicate(): Promise<Book | null> {
    return this.write(async (book) => {
      await this.flush();
      return this.booksService.duplicateBook(book.id);
    });
  }
  async trash(): Promise<boolean> {
    const done = await this.write(async (book) => {
      await this.flush();
      await this.booksService.deleteBookToTrash(book.id);
      await this.autosave.clear(book.id);
      return true;
    });
    return done === true;
  }

  /** Reports a failure of a read-only action with the usual "reconnect" way out. */
  report(error: unknown, retry?: () => void): void {
    this.errors.report(withReauthIfNeeded(error, () => this.workspace.reauthorize(), retry));
  }

  // why: these operations rewrite book.json from disk; whatever was typed in the
  //      last second has to be there first or it would be lost.
  private async flush(): Promise<void> {
    const book = this.book();
    if (book) await this.autosave.flush(book.id);
  }

  private async write<T>(run: (book: Book) => Promise<T>): Promise<T | null> {
    const book = this.book();
    if (!book || !this.lock.guardWrite()) return null;
    try {
      await this.workspace.ensureWritable();
      return await run(book);
    } catch (e) {
      this.report(e);
      return null;
    }
  }

  private async reload(id: string): Promise<void> {
    if (this.destroyed) return;
    this.bookSignal.set(await this.booksService.readBook(id));
    this.chaptersSignal.set(await this.booksService.listChapters(id));
  }

  // why: the chapter just left may still be saving its writing stats and bookmark in
  //      the same file; this page only writes what it edits.
  private async withOwnFields({ id, title, tags, subtitle, synopsis }: Book): Promise<Book> {
    return {
      ...(await this.booksService.readBook(id)),
      title,
      tags,
      ...(subtitle === undefined ? {} : { subtitle }),
      ...(synopsis === undefined ? {} : { synopsis }),
    };
  }

  private scheduleSave(book: Book): void {
    this.statusSignal.set('unsaved');
    this.autosave.schedule<Book>(book.id, BOOK_KIND, () => book, {
      onFlush: async (payload) => {
        try {
          this.statusSignal.set('saving');
          await this.booksService.saveBook(await this.withOwnFields(payload));
          // why: what was typed while the file was being written has its own save
          //      waiting; clearing now would throw it away.
          if (this.status() !== 'saving') return;
          await this.autosave.clear(payload.id);
          this.statusSignal.set('saved');
        } catch (e) {
          this.report(e, () => this.scheduleSave(payload));
          this.statusSignal.set('unsaved');
        }
      },
    });
  }
}
