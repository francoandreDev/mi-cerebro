import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';

import type { CopyRow, CopyStatus } from '../utils/copy-rows.utils';

const STATUS_LABEL: Readonly<Record<CopyStatus, TranslationKey>> = {
  idle: 'backup.github.status.idle',
  ok: 'backup.github.status.ok',
  'up-to-date': 'backup.github.status.upToDate',
  error: 'backup.github.status.error',
  absent: 'backup.github.status.absent',
  divergent: 'backup.github.status.divergent',
};

/** What happened to each part of each variant in the last upload or download. */
@Component({
  selector: 'mc-github-variants',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    @for (row of rows(); track row.variantId) {
      <article>
        <h3>{{ row.name }}</h3>
        <ul>
          @for (part of row.parts; track part.facet) {
            <li [attr.data-status]="part.status">
              <span class="part">{{ i18n.t(facetKey(part.facet)) }}</span>
              <span class="status">{{ i18n.t(labels[part.status]) }}</span>
              @if (part.error) {
                <span class="detail">{{ detail(part.error) }}</span>
              }
              @if (part.status === 'divergent') {
                <a
                  class="mc-btn"
                  data-tutorial="sync-divergent-link"
                  routerLink="/variants/merge"
                  [queryParams]="{ incoming: 'remote', ref: part.ref, into: row.variantId }"
                  >{{ i18n.t('backup.github.resolve') }}</a
                >
              }
            </li>
          }
        </ul>
      </article>
    }
  `,
  styles: `
    :host {
      display: block;
    }
    article {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 24px;
      padding: 14px 0;
      border-bottom: 1px solid var(--mc-border-default);
    }
    article:last-child {
      border-bottom: 0;
    }
    h3 {
      flex: 0 0 160px;
      font-size: 15px;
      font-weight: 600;
      overflow-wrap: anywhere;
    }
    ul {
      display: flex;
      flex: 1 1 260px;
      flex-direction: column;
      gap: 6px;
      min-width: 0;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px 12px;
      font-size: 14px;
    }
    .part {
      flex: 0 0 96px;
    }
    .status {
      color: var(--mc-fg-muted);
    }
    [data-status='ok'] .status,
    [data-status='up-to-date'] .status {
      color: var(--mc-success-text);
    }
    [data-status='error'] .status {
      color: var(--mc-danger-text);
    }
    [data-status='divergent'] .status {
      color: var(--mc-warning-text);
    }
    .detail {
      flex-basis: 100%;
      color: var(--mc-fg-muted);
      font-size: 13px;
      overflow-wrap: anywhere;
    }
  `,
})
export class GithubVariantsComponent {
  protected readonly i18n = inject(I18nService);
  readonly rows = input.required<readonly CopyRow[]>();
  protected readonly labels = STATUS_LABEL;

  // why: the core stores app errors as "CODE: message key"; show the message, keep the code.
  protected detail(error: string): string {
    return error.replace(/errors\.[\w.]+/, (key) => this.i18n.t(key as TranslationKey));
  }

  protected facetKey(facet: string): TranslationKey {
    return `backup.github.part.${facet}` as TranslationKey;
  }
}
