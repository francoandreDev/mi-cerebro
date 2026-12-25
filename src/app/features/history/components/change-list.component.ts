import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';

import type { ChangeRow } from '../utils/change-row';
import { groupByDay, timeOf } from '../utils/day-groups';

@Component({
  selector: 'mc-change-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (day of days(); track day.key) {
      <section [attr.aria-label]="day.label">
        <h2 class="mc-section-title">{{ day.label }}</h2>
        @for (row of day.items; track row.oid) {
          <button
            type="button"
            class="row"
            data-tutorial="history-row"
            [id]="'change-' + row.oid"
            [attr.aria-current]="row.oid === selected() ? 'true' : null"
            (click)="pick.emit(row.oid)"
          >
            <span class="time">{{ time(row.date) }}</span>
            <span class="text">
              <span class="title mc-ellipsis">{{ row.title }}</span>
              <span class="sub mc-ellipsis">{{ row.summary }}</span>
              @for (name of row.milestones; track name) {
                <span class="mark mc-ellipsis">{{
                  i18n.t('backup.history.milestone', { name })
                }}</span>
              }
            </span>
          </button>
        }
      </section>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    section {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 14px;
      width: 100%;
      min-height: 65px;
      padding: 12px;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: var(--mc-fg-primary);
      text-align: left;
      cursor: pointer;
    }
    .row:hover {
      background: var(--mc-bg-hover);
    }
    .row[aria-current] {
      background: var(--mc-bg-selected);
    }
    .row:focus-visible {
      outline-offset: -2px;
    }
    .time {
      flex: none;
      min-width: 32px;
      color: var(--mc-fg-muted);
      font-size: 13px;
      font-variant-numeric: tabular-nums;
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
      line-height: 22px;
    }
    .sub,
    .mark {
      color: var(--mc-fg-muted);
      font-size: 13px;
      line-height: 18px;
    }
    .mark {
      color: var(--mc-accent-text);
    }
  `,
})
export class ChangeListComponent {
  protected readonly i18n = inject(I18nService);

  readonly rows = input.required<readonly ChangeRow[]>();
  readonly selected = input<string | null>(null);
  readonly timezone = input.required<string>();
  readonly pick = output<string>();

  protected readonly days = computed(() =>
    groupByDay(this.rows(), new Date(), this.timezone(), this.i18n.t.bind(this.i18n)),
  );

  protected time(date: Date): string {
    return timeOf(date, this.timezone());
  }
}
