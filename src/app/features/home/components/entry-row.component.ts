import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import type { DashboardEntryKind, DashboardRecentEntry } from '@core/dashboard/dashboard.types';
import { I18nService } from '@core/i18n/i18n.service';
import { IconComponent } from '@shared/icon/icon.component';
import type { IconName } from '@shared/icon/icons.data';
import { McShortDatePipe } from '@shared/pipes/mc-date.pipe';

const ICON: Record<DashboardEntryKind, IconName> = {
  note: 'note',
  writing: 'pen-nib',
  list: 'list-bullets',
  'book-chapter': 'books',
};

@Component({
  selector: 'mc-entry-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, McShortDatePipe],
  template: `
    <button type="button" class="main" (click)="open.emit()">
      <mc-icon [name]="icon()" />
      <span class="text">
        <span class="title mc-ellipsis">{{ title() }}</span>
        @if (detail()) {
          <span class="detail mc-ellipsis">{{ detail() }}</span>
        }
      </span>
      <span class="when">{{ entry().updatedAt | mcShortDate: 'ago' }}</span>
    </button>
    <ng-content />
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 8px;
      border-bottom: 1px solid var(--mc-border-default);
    }
    .main {
      display: flex;
      flex: 1;
      align-items: center;
      gap: 12px;
      min-width: 0;
      padding: 14px 0;
      color: inherit;
      text-align: left;
      cursor: pointer;
    }
    mc-icon {
      flex: none;
      color: var(--mc-fg-muted);
      font-size: 18px;
    }
    .text {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 1px;
      min-width: 0;
    }
    .title {
      font-size: 15px;
      line-height: 1.45;
    }
    .main:hover .title {
      text-decoration: underline;
    }
    .detail,
    .when {
      color: var(--mc-fg-muted);
      font-size: 13px;
      line-height: 1.45;
    }
    .when {
      flex: none;
    }
  `,
})
export class EntryRowComponent {
  readonly entry = input.required<DashboardRecentEntry>();
  /** Only makes the relative date refresh with the clock. */
  readonly now = input.required<Date>();
  readonly open = output<void>();

  private readonly i18n = inject(I18nService);

  protected readonly icon = computed(() => ICON[this.entry().kind]);
  protected readonly title = computed(() => {
    const e = this.entry();
    return (e.bookTitle ?? e.title) || this.i18n.t('today.untitled');
  });
  protected readonly detail = computed(() => {
    const e = this.entry();
    if (e.bookTitle !== undefined) {
      const title = e.title || this.i18n.t('today.untitled');
      return this.i18n.t('today.recent.chapter', { n: e.chapterNumber ?? 1, title });
    }
    if (e.words !== undefined) return this.plural('words', e.words);
    if (e.items !== undefined) return this.plural('items', e.items);
    return e.preview;
  });

  private plural(what: 'words' | 'items', n: number): string {
    return n === 1
      ? this.i18n.t(`today.recent.${what}.one`)
      : this.i18n.t(`today.recent.${what}.many`, { n });
  }
}
