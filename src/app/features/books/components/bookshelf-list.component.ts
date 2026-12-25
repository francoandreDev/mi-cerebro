import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { BookVolumeComponent } from '@shared/entity-cards/book-volume.component';
import { McShortDatePipe } from '@shared/pipes/mc-date.pipe';

import type { BookSummary } from '../models/book.types';
import type { CatalogShelf } from './book-catalog-overlay.component';

@Component({
  selector: 'mc-bookshelf-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BookVolumeComponent, McShortDatePipe],
  template: `
    <ul class="mc-panel list" data-tutorial="books-shelf">
      @for (row of rows(); track row.book.id) {
        <li>
          <button type="button" class="row" (click)="openBook.emit(row.book)">
            <mc-book-volume
              density="micro"
              tallness="medium"
              aria-hidden="true"
              [bookId]="row.book.id"
              [chapterCount]="row.book.chapterCount"
              [accent]="row.book.accent"
            />
            <span class="main">
              <span class="title mc-ellipsis">{{
                row.book.title || t('books.untitledTitle')
              }}</span>
              <span class="meta">{{ row.meta }}</span>
            </span>
            <span class="shelf mc-ellipsis">{{ row.shelf }}</span>
            <span class="when">{{ row.book.updatedAt | mcShortDate: 'ago' }}</span>
          </button>
        </li>
      }
    </ul>
  `,
  styles: `
    .list {
      overflow: hidden;
    }
    li + li {
      border-top: 1px solid var(--mc-border-default);
    }
    .row {
      display: flex;
      align-items: center;
      gap: 16px;
      width: 100%;
      min-height: 68px;
      padding: 8px 16px;
      text-align: left;
    }
    .row:hover {
      background: var(--mc-bg-hover);
    }
    .row:focus-visible {
      outline: 2px solid var(--mc-accent-primary);
      outline-offset: -2px;
      box-shadow: none;
    }
    .main {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-width: 0;
    }
    .title {
      font: 600 18px / 1.4 var(--mc-font-serif);
    }
    .meta,
    .shelf,
    .when {
      color: var(--mc-fg-muted);
      font-size: 13px;
    }
    .shelf {
      flex: 0 1 180px;
    }
    .when {
      flex: 0 0 110px;
      text-align: right;
    }
    @media (max-width: 720px) {
      .shelf {
        display: none;
      }
      .when {
        flex-basis: auto;
      }
    }
  `,
})
export class BookshelfListComponent {
  readonly shelves = input.required<readonly CatalogShelf[]>();
  readonly openBook = output<BookSummary>();

  private readonly i18n = inject(I18nService);

  protected readonly rows = computed(() =>
    this.shelves().flatMap((s) =>
      s.books.map((book) => ({ book, shelf: s.label, meta: this.meta(book) })),
    ),
  );

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  private meta(book: BookSummary): string {
    const words = book.chapters.reduce((sum, c) => sum + c.words, 0);
    return [
      this.i18n.t(
        book.chapterCount === 1 ? 'books.chapters.countOne' : 'books.chapters.countMany',
        {
          count: book.chapterCount,
        },
      ),
      this.i18n.t(words === 1 ? 'books.words.one' : 'books.words.many', {
        count: words.toLocaleString('es-AR'),
      }),
    ].join(', ');
  }
}
