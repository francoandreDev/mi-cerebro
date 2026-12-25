import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { WritingStats } from '@core/writing-stats/writing-stats.types';

import type { ChapterSummary } from '../models/book.types';

export interface ReaderWritingStats {
  readonly chapter: WritingStats;
  readonly book: WritingStats;
  readonly global: WritingStats;
}

const WORDS_PER_MINUTE = 200;

// Reading progress of the book plus the writing pace (today, average, record).
@Component({
  selector: 'mc-reader-progress',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="where">{{ where() }}</p>
    <dl>
      <div>
        <dt>{{ t('stats.scope.chapter') }}</dt>
        <dd>{{ size(chapterWords()) }}</dd>
      </div>
      <div>
        <dt>{{ t('stats.scope.book') }}</dt>
        <dd>{{ size(bookWords()) }}</dd>
      </div>
    </dl>
    <h3 class="mc-section-title">{{ t('books.progress.written') }}</h3>
    <table>
      <thead>
        <tr>
          <td></td>
          <th scope="col">{{ t('stats.today') }}</th>
          <th scope="col">{{ t('stats.average') }}</th>
          <th scope="col">{{ t('stats.record') }}</th>
        </tr>
      </thead>
      <tbody>
        @for (row of rows(); track row.label) {
          <tr>
            <th scope="row">{{ row.label }}</th>
            <td>{{ round(row.stats.actual) }}</td>
            <td>{{ round(row.stats.average) }}</td>
            <td>{{ round(row.stats.record) }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 12px;
      font-size: 14px;
    }
    .where {
      font-weight: 600;
    }
    dl {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin: 0;
    }
    dl > div {
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }
    dt,
    thead th {
      color: var(--mc-fg-muted);
    }
    dd {
      margin: 0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-variant-numeric: tabular-nums;
    }
    th {
      font-weight: 400;
      text-align: left;
    }
    td,
    thead th {
      padding: 4px 0 4px 10px;
      text-align: right;
    }
  `,
})
export class ReaderProgressComponent {
  readonly chapters = input.required<readonly ChapterSummary[]>();
  readonly activeIndex = input.required<number>();
  readonly stats = input.required<ReaderWritingStats>();

  private readonly i18n = inject(I18nService);

  protected readonly chapterWords = computed(() => this.chapters()[this.activeIndex()]?.words ?? 0);
  protected readonly bookWords = computed(() =>
    this.chapters().reduce((sum, ch) => sum + ch.words, 0),
  );
  protected readonly where = computed(() =>
    this.t('books.reader.progressLabel', {
      current: this.activeIndex() + 1,
      total: this.chapters().length,
    }),
  );
  protected readonly rows = computed(() => {
    const { chapter, book, global } = this.stats();
    return [
      { label: this.t('stats.scope.chapter'), stats: chapter },
      { label: this.t('stats.scope.book'), stats: book },
      { label: this.t('stats.scope.global'), stats: global },
    ];
  });

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }
  protected round(n: number): string {
    return Math.round(n).toLocaleString('es-AR');
  }
  protected size(words: number): string {
    const minutes = Math.ceil(words / WORDS_PER_MINUTE);
    return [
      this.t(words === 1 ? 'books.words.one' : 'books.words.many', {
        count: words.toLocaleString('es-AR'),
      }),
      this.t('books.editor.footerReading', { n: minutes }),
    ].join(', ');
  }
}
