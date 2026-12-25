import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import type { DashboardReminderItem } from '@core/dashboard/dashboard.types';
import { DEVICE_TIMEZONE } from '@core/dashboard/local-day';
import { I18nService } from '@core/i18n/i18n.service';
import { shortDate } from '@shared/utils/short-date';

const VISIBLE = 3;

@Component({
  selector: 'mc-upcoming-reminders',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <h2 class="mc-section-title">
      <a routerLink="/reminders">{{ i18n.t('today.reminders.title') }}</a>
    </h2>
    @if (rows().length === 0) {
      <p class="empty">{{ i18n.t('today.reminders.empty') }}</p>
    } @else {
      <ul>
        @for (row of rows(); track row.id) {
          <li>
            <button type="button" class="row" (click)="open.emit()">
              <span class="when">{{ row.when }}</span>
              <span class="when day">{{ row.day }}</span>
              <span class="title">{{ row.title }}</span>
            </button>
          </li>
        }
      </ul>
      @if (hidden() > 0) {
        <button type="button" class="more" (click)="expanded.set(!expanded())">
          {{ expanded() ? i18n.t('today.less') : i18n.t('today.more', { n: hidden() }) }}
        </button>
      }
    }
  `,
  styleUrl: './section-heading.css',
  styles: `
    :host {
      gap: 5px;
    }
    .row {
      display: flex;
      align-items: baseline;
      gap: 12px;
      width: 100%;
      padding: 5px 0;
      color: inherit;
      font-size: 15px;
      line-height: 1.45;
      text-align: left;
      cursor: pointer;
    }
    .when {
      flex: 0 0 116px;
      color: var(--mc-warning-text);
      font-size: 14px;
    }
    .day {
      display: none;
    }
    ul {
      margin-bottom: -7px;
    }
    .title {
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .row:hover .title {
      text-decoration: underline;
    }
    /* why: on a phone the hour reads as part of the line, without its own column. */
    @media (max-width: 640px) {
      .row {
        gap: 6px;
      }
      .when:not(.day) {
        display: none;
      }
      .day {
        display: inline;
        flex: none;
        color: inherit;
        font-size: 15px;
      }
    }
  `,
})
export class UpcomingRemindersComponent {
  readonly reminders = input.required<readonly DashboardReminderItem[]>();
  readonly now = input.required<Date>();
  readonly open = output<void>();

  protected readonly i18n = inject(I18nService);
  protected readonly expanded = signal(false);
  protected readonly hidden = computed(() => Math.max(0, this.reminders().length - VISIBLE));
  protected readonly rows = computed(() => {
    const now = this.now();
    const shown = this.expanded() ? this.reminders() : this.reminders().slice(0, VISIBLE);
    return shown.map((r) => ({
      id: r.id,
      title: r.title || this.i18n.t('today.untitled'),
      when: shortDate(r.dueAt, 'when', now, DEVICE_TIMEZONE),
      // why: phones only have room for the hour of today or the name of the day.
      day: shortDate(r.dueAt, 'when', now, DEVICE_TIMEZONE).split(',')[0],
    }));
  });
}
