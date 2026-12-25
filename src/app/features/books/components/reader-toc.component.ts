import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { IconComponent } from '@shared/icon/icon.component';
import { toRoman } from '@shared/utils/roman';

import type { ChapterSummary } from '../models/book.types';

@Component({
  selector: 'mc-reader-toc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <nav [attr.aria-label]="t('books.reader.indexTitle')">
      <ol>
        @for (item of items(); track item.id) {
          <li>
            <button
              type="button"
              class="item"
              [attr.aria-current]="item.id === activeChapterId() ? 'page' : null"
              (click)="jumpTo.emit(item.id)"
            >
              <span class="roman">{{ item.roman }}</span>
              <span>{{ item.title }}</span>
            </button>
          </li>
        }
      </ol>
    </nav>
    @if (editable()) {
      <button type="button" class="mc-btn mc-btn--quiet add" (click)="addChapter.emit()">
        <mc-icon name="plus" />
        {{ t('books.chapters.new') }}
      </button>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-height: 0;
    }
    nav {
      overflow-y: auto;
    }
    .item {
      display: flex;
      align-items: baseline;
      gap: 8px;
      width: 100%;
      padding: 10px 12px;
      border-radius: 8px;
      color: var(--mc-fg-muted);
      font: 17px / 1.25 var(--mc-font-serif);
      text-align: left;
    }
    .item:hover {
      background: var(--mc-bg-hover);
    }
    .item[aria-current] {
      background: var(--mc-bg-selected);
      color: var(--mc-fg-primary);
      font-weight: 600;
    }
    .item:focus-visible {
      outline: 2px solid var(--mc-accent-primary);
      outline-offset: -2px;
      box-shadow: none;
    }
    .roman {
      flex: none;
      min-width: 24px;
      font-size: 16px;
      font-weight: 400;
    }
    .add {
      flex: none;
      align-self: flex-start;
    }
  `,
})
export class ReaderTocComponent {
  readonly chapters = input.required<readonly ChapterSummary[]>();
  readonly activeChapterId = input<string | null>(null);
  readonly editable = input<boolean>(false);
  readonly jumpTo = output<string>();
  readonly addChapter = output<void>();

  private readonly i18n = inject(I18nService);

  protected readonly items = computed(() =>
    this.chapters().map((ch, i) => ({
      id: ch.id,
      roman: toRoman(i + 1),
      title: ch.title || this.t('books.chapters.untitled'),
    })),
  );

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }
}
