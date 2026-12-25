import {
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
  type Signal,
} from '@angular/core';

import type { Book, BookFaceRef, ChapterSummary } from '../models/book.types';
import { BookImagesService } from '../services/book-images.service';

/** Object URLs of the photos of an open book; releases them when they change. */
export class BookPhotos {
  private readonly images = inject(BookImagesService);
  private readonly faceUrls = signal<Partial<Record<'front' | 'back', string>>>({});
  private readonly chapterUrls = signal<Readonly<Record<string, string>>>({});
  readonly faces = this.faceUrls.asReadonly();
  readonly chapters = this.chapterUrls.asReadonly();

  constructor(book: Signal<Book | null>, chapters: Signal<readonly ChapterSummary[]>) {
    // why: `book` is a new object on every keystroke of its title; the photos
    //      only depend on these three fields.
    const withFaces = computed(book, {
      equal: (a, b) => a?.id === b?.id && a?.cover === b?.cover && a?.back === b?.back,
    });
    effect((onCleanup) => {
      const current = withFaces();
      let stale = false;
      onCleanup(() => (stale = true));
      void this.loadFaces(current).then((next) => this.publish(this.faceUrls, next, stale));
    });
    effect((onCleanup) => {
      const list = chapters();
      const id = untracked(book)?.id;
      let stale = false;
      onCleanup(() => (stale = true));
      void this.loadChapters(id, list).then((next) => this.publish(this.chapterUrls, next, stale));
    });
    inject(DestroyRef).onDestroy(() => {
      release(this.faceUrls());
      release(this.chapterUrls());
    });
  }

  private publish<T extends Partial<Record<string, string>>>(
    target: { (): T; set(v: T): void },
    next: T,
    stale: boolean,
  ): void {
    if (stale) return release(next);
    release(target());
    target.set(next);
  }

  private async loadFaces(book: Book | null): Promise<Partial<Record<'front' | 'back', string>>> {
    const front = await this.faceUrl(book, book?.cover);
    const back = await this.faceUrl(book, book?.back);
    return { ...(front ? { front } : {}), ...(back ? { back } : {}) };
  }

  private async faceUrl(book: Book | null, ref: BookFaceRef | undefined): Promise<string | null> {
    if (!book || ref?.kind !== 'image') return null;
    try {
      return URL.createObjectURL(await this.images.readFaceBlob(book.id, ref));
    } catch (cause) {
      console.warn('[books] cover/back image load failed', cause);
      return null;
    }
  }

  private async loadChapters(
    bookId: string | undefined,
    chapters: readonly ChapterSummary[],
  ): Promise<Record<string, string>> {
    const next: Record<string, string> = {};
    if (!bookId) return next;
    for (const ch of chapters) {
      if (ch.image.kind !== 'image') continue;
      try {
        next[ch.id] = URL.createObjectURL(await this.images.readChapterImageBlob(bookId, ch.image));
      } catch (cause) {
        console.warn('[books] chapter image load failed', cause);
      }
    }
    return next;
  }
}

const release = (urls: Partial<Record<string, string>>): void => {
  for (const url of Object.values(urls)) if (url) URL.revokeObjectURL(url);
};
