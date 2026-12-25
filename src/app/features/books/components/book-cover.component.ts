import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { Tag } from '@core/tags/tag.types';
import { bookColor } from '@shared/entity-cards/book-color';
import { IconComponent } from '@shared/icon/icon.component';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';
import { TagPickerComponent } from '@shared/tags/tag-picker.component';

import type { Book } from '../models/book.types';

export type BookFace = 'front' | 'back';
export interface ResumeAction {
  readonly chapterId: string;
  readonly label: string;
}

@Component({
  selector: 'mc-book-cover',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, MenuButtonComponent, RouterLink, TagPickerComponent],
  templateUrl: './book-cover.component.html',
  styleUrl: './book-cover.component.css',
  host: {
    '[style.--mc-cover]': 'color()',
    '[style.background-image]': 'photo()',
  },
})
export class BookCoverComponent {
  readonly book = input.required<Book>();
  readonly face = input.required<BookFace>();
  readonly photoUrl = input<string | null>(null);
  readonly summary = input('');
  readonly resume = input<ResumeAction | null>(null);
  readonly editable = input(true);
  readonly availableTags = input.required<readonly Tag[]>();
  readonly authorBio = input('');

  readonly titleChange = output<string>();
  readonly subtitleChange = output<string>();
  readonly synopsisChange = output<string>();
  readonly faceChange = output<BookFace>();
  readonly resumeAt = output<string>();
  readonly pickPhoto = output<File>();
  readonly removePhoto = output<void>();
  readonly addTag = output<string>();
  readonly removeTag = output<string>();

  protected readonly color = computed(() => bookColor(this.book().id, this.book().accent));
  // why: a photo needs a veil for the white lettering to read whatever it shows.
  protected readonly photo = computed(() => {
    const url = this.photoUrl();
    return url ? `linear-gradient(rgb(0 0 0 / 0.5), rgb(0 0 0 / 0.6)), url(${url})` : null;
  });
  protected readonly changeLabel = computed(() =>
    this.t(this.face() === 'front' ? 'books.open.changeCover' : 'books.open.changeBack'),
  );
  protected readonly photoOptions = computed<readonly MenuOption[]>(() => [
    { key: 'pick', label: this.t('books.open.photoReplace'), icon: 'image' },
    { key: 'remove', label: this.t('books.open.photoRemove'), icon: 'trash' },
  ]);

  private readonly i18n = inject(I18nService);
  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected valueOf(event: Event): string {
    return (event.target as HTMLTextAreaElement).value;
  }
  // why: the title wraps like a printed one but stays a single line of text.
  protected onTitle(event: Event): void {
    this.titleChange.emit(this.valueOf(event).replace(/\n/g, ' '));
  }
  protected onEnter(event: Event): void {
    event.preventDefault();
    (event.target as HTMLElement).blur();
  }
  protected onPhotoOption(key: string, input: HTMLInputElement): void {
    if (key === 'pick') input.click();
    else this.removePhoto.emit();
  }
  protected onFile(input: HTMLInputElement): void {
    const file = input.files?.[0];
    input.value = '';
    if (file) this.pickPhoto.emit(file);
  }
}
