import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  HostListener,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';

import { BgColorDirective } from '@shared/directives/bg-color.directive';
import { bookColor } from '@shared/entity-cards/book-color';
import { IconComponent } from '@shared/icon/icon.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';

import type { BookSummary } from '../models/book.types';

export interface CatalogShelf {
  readonly folder: string;
  readonly label: string;
  readonly books: readonly BookSummary[];
  readonly pinned: boolean;
}

// why: diálogo que lista estantes + libros del workspace.
//      UI pura, sin persistencia: cada apertura refleja el estado actual.
//      El filtro interior y las dos listas scrollables hacen que escale a
//      cientos de libros sin volverse inviable.
@Component({
  selector: 'mc-book-catalog-overlay',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BgColorDirective, IconComponent, TextFieldComponent],
  templateUrl: './book-catalog-overlay.component.html',
  styleUrl: './book-catalog-overlay.component.css',
})
export class BookCatalogOverlayComponent {
  readonly shelves = input.required<readonly CatalogShelf[]>();
  readonly untitledLabel = input<string>('Sin título');
  readonly dismiss = output<void>();
  readonly pick = output<string>();
  readonly togglePin = output<string>();

  private readonly i18n = inject(I18nService);

  constructor() {
    const host: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const opener = document.activeElement;
    afterNextRender(() => host.querySelector('input')?.focus());
    inject(DestroyRef).onDestroy(() => opener instanceof HTMLElement && opener.focus());
  }

  // why: null = sin filtro de estante (muestra todos). Caso default.
  protected readonly selectedFolder = signal<string | null>(null);
  protected readonly query = signal<string>('');

  protected readonly totalBooks = computed(() =>
    this.shelves().reduce((acc, s) => acc + s.books.length, 0),
  );

  protected readonly visibleBooks = computed<readonly BookSummary[]>(() => {
    const q = this.query().trim().toLowerCase();
    const selected = this.selectedFolder();
    const out: BookSummary[] = [];
    for (const shelf of this.shelves()) {
      if (selected !== null && shelf.folder !== selected) continue;
      for (const b of shelf.books) {
        if (q === '' || b.title.toLowerCase().includes(q)) out.push(b);
      }
    }
    return out;
  });

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }
  protected selectShelf(folder: string | null): void {
    this.selectedFolder.set(folder);
  }
  protected onTogglePin(folder: string, event: Event): void {
    event.stopPropagation();
    this.togglePin.emit(folder);
  }
  protected onBookClick(id: string): void {
    this.pick.emit(id);
  }
  @HostListener('document:keydown.escape', ['$event'])
  protected onEscape(event: Event): void {
    event.preventDefault();
    this.dismiss.emit();
  }
  protected colorOf(b: BookSummary): string {
    return bookColor(b.id, b.accent);
  }
  protected displayTitle(b: BookSummary): string {
    return b.title || this.untitledLabel();
  }
}
