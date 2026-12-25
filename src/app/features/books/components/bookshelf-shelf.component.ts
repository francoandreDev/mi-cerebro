import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { BookVolumeComponent } from '@shared/entity-cards/book-volume.component';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';

import type { BookSummary } from '../models/book.types';
import type { CatalogShelf } from './book-catalog-overlay.component';

export type ShelfAction = 'open' | 'new' | 'pin' | 'manage';

// Books per shelf that fit side by side with another shelf before wrapping.
const WIDE_FROM = 8;

@Component({
  selector: 'mc-bookshelf-shelf',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BookVolumeComponent, MenuButtonComponent],
  templateUrl: './bookshelf-shelf.component.html',
  styleUrl: './bookshelf-shelf.component.css',
  host: { '[class.wide]': 'wide()', '[class.compact]': "density() === 'compact'" },
})
export class BookshelfShelfComponent {
  readonly shelf = input.required<CatalogShelf>();
  readonly density = input<'normal' | 'compact'>('normal');
  readonly draggingId = input<string | null>(null);
  readonly openingId = input<string | null>(null);

  readonly openBook = output<BookSummary>();
  readonly action = output<ShelfAction>();
  readonly dragStart = output<{ id: string; event: DragEvent }>();
  readonly dragEnd = output<void>();
  readonly dropOnBook = output<{ targetId: string; event: DragEvent }>();
  readonly dropOnShelf = output<DragEvent>();

  protected readonly over = signal(false);
  protected readonly wide = computed(() => this.shelf().books.length >= WIDE_FROM);
  protected readonly options = computed<readonly MenuOption[]>(() => [
    { key: 'open', label: this.t('books.shelf.menu.open'), icon: 'folder-open' },
    { key: 'new', label: this.t('books.shelf.menu.new'), icon: 'plus' },
    {
      key: 'pin',
      label: this.t(this.shelf().pinned ? 'books.catalog.unpin' : 'books.catalog.pin'),
      icon: this.shelf().pinned ? 'push-pin-slash' : 'push-pin',
    },
    {
      key: 'manage',
      label: this.t('books.shelf.menu.manage'),
      icon: 'pencil-simple',
      separator: true,
    },
  ]);

  private readonly i18n = inject(I18nService);
  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected title(book: BookSummary): string {
    return book.title || this.t('books.untitledTitle');
  }

  protected choose(key: string): void {
    this.action.emit(key as ShelfAction);
  }

  protected onDragOver(event: DragEvent): void {
    if (this.draggingId() === null) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    this.over.set(true);
  }

  protected onDrop(event: DragEvent, targetId: string | null): void {
    event.preventDefault();
    event.stopPropagation();
    this.over.set(false);
    if (targetId === null) this.dropOnShelf.emit(event);
    else this.dropOnBook.emit({ targetId, event });
  }
}
