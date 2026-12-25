import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { BgColorDirective } from '@shared/directives/bg-color.directive';
import { bookColor } from '@shared/entity-cards/book-color';
import { IconComponent } from '@shared/icon/icon.component';

import type { BookSummary } from '../models/book.types';
import type { ResumePoint } from '../services/reading-position';

@Component({
  selector: 'mc-continue-reading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BgColorDirective, IconComponent],
  template: `
    <span class="cover" [mcBgColor]="color()"></span>
    <div class="text">
      <span class="title">{{ book().title || t('books.untitledTitle') }}</span>
      <span class="where">{{ where() }}</span>
    </div>
    <button type="button" class="mc-btn" (click)="resumed.emit()">
      <mc-icon name="arrow-right" />
      {{ t('books.continue.action') }}
    </button>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 16px;
      padding: 12px 16px;
      border: 1px solid var(--mc-border-default);
      border-radius: 10px;
      background: var(--mc-bg-surface);
    }
    .cover {
      flex: none;
      width: 34px;
      height: 46px;
      border-radius: 3px;
    }
    .text {
      display: flex;
      flex: 1 1 200px;
      flex-direction: column;
      gap: 1px;
      min-width: 0;
    }
    .title {
      font: 600 18px / 1.45 var(--mc-font-serif);
    }
    .where {
      color: var(--mc-fg-muted);
      font-size: 13px;
    }
  `,
})
export class ContinueReadingComponent {
  readonly book = input.required<BookSummary>();
  readonly point = input.required<ResumePoint>();
  readonly resumed = output<void>();

  private readonly i18n = inject(I18nService);

  protected readonly color = computed(() => bookColor(this.book().id, this.book().accent));
  protected readonly where = computed(() => {
    const { chapter, number, source } = this.point();
    return this.t(source === 'bookmark' ? 'books.continue.bookmark' : 'books.continue.lastRead', {
      n: number,
      title: chapter.title || this.t('books.chapters.untitled'),
    });
  });

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }
}
