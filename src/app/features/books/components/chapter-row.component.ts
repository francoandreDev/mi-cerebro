import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { bookColor } from '@shared/entity-cards/book-color';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';

import type { ChapterSummary } from '../models/book.types';
import { chapterGlyph } from './chapter-glyphs';

@Component({
  selector: 'mc-chapter-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MenuButtonComponent],
  templateUrl: './chapter-row.component.html',
  styleUrl: './chapter-row.component.css',
  host: { '[class.bookmarked]': 'bookmarked()', '[style.--thumb]': 'color()' },
})
export class ChapterRowComponent {
  readonly chapter = input.required<ChapterSummary>();
  readonly first = input(false);
  readonly last = input(false);
  readonly bookmarked = input(false);
  readonly editable = input(true);
  readonly thumbUrl = input<string | null>(null);

  readonly open = output<void>();
  /** -1 up, +1 down. */
  readonly move = output<-1 | 1>();
  readonly remove = output<void>();
  readonly pickImage = output<File>();
  readonly removeImage = output<void>();

  protected readonly color = computed(() => bookColor(this.chapter().id));
  protected readonly glyph = computed(() => chapterGlyph(this.chapter().id));
  protected readonly title = computed(
    () => this.chapter().title || this.t('books.chapters.untitled'),
  );
  protected readonly sub = computed(() => {
    if (this.bookmarked()) return this.t('books.index.bookmarkHere');
    const count = this.chapter().words;
    return this.t(count === 1 ? 'books.words.one' : 'books.words.many', {
      count: count.toLocaleString('es-AR'),
    });
  });
  protected readonly pages = computed(() => {
    const { pageStart: start, pageEnd: end } = this.chapter();
    return start === end
      ? this.t('books.index.page', { page: start })
      : this.t('books.index.pages', { start, end });
  });
  protected readonly pagesHint = computed(() =>
    this.chapter().pageCountEstimated ? this.t('books.index.pagesEstimated') : null,
  );
  protected readonly options = computed<readonly MenuOption[]>(() => [
    {
      key: 'up',
      label: this.t('books.chapters.moveUp'),
      icon: 'arrow-up',
      disabled: this.first(),
    },
    {
      key: 'down',
      label: this.t('books.chapters.moveDown'),
      icon: 'arrow-down',
      disabled: this.last(),
    },
    { key: 'photo', label: this.t('books.chapters.imagePick'), icon: 'image', separator: true },
    ...(this.thumbUrl()
      ? [{ key: 'unphoto', label: this.t('books.chapters.imageRemove'), icon: 'x' } as const]
      : []),
    {
      key: 'remove',
      label: this.t('books.chapters.delete'),
      icon: 'trash',
      danger: true,
      separator: true,
    },
  ]);

  private readonly i18n = inject(I18nService);
  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected choose(key: string, file: HTMLInputElement): void {
    if (key === 'up') this.move.emit(-1);
    else if (key === 'down') this.move.emit(1);
    else if (key === 'photo') file.click();
    else if (key === 'unphoto') this.removeImage.emit();
    else this.remove.emit();
  }
  protected onFile(input: HTMLInputElement): void {
    const file = input.files?.[0];
    input.value = '';
    if (file) this.pickImage.emit(file);
  }
}
