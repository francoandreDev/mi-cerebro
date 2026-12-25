import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import type { DashboardRecentEntry } from '@core/dashboard/dashboard.types';
import { I18nService } from '@core/i18n/i18n.service';

import { EntryRowComponent } from './entry-row.component';

const VISIBLE = 3;

@Component({
  selector: 'mc-recent-entries',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EntryRowComponent],
  template: `
    <h2 class="mc-section-title">{{ i18n.t('today.recent.title') }}</h2>
    @if (entries().length === 0) {
      <p class="empty">{{ i18n.t('today.recent.empty') }}</p>
    } @else {
      <ul>
        @for (entry of shown(); track entry.id) {
          <li><mc-entry-row [entry]="entry" [now]="now()" (open)="open.emit(entry)" /></li>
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
      gap: 4px;
    }
  `,
})
export class RecentEntriesComponent {
  readonly entries = input.required<readonly DashboardRecentEntry[]>();
  readonly now = input.required<Date>();
  readonly open = output<DashboardRecentEntry>();

  protected readonly i18n = inject(I18nService);
  protected readonly expanded = signal(false);
  protected readonly hidden = computed(() => Math.max(0, this.entries().length - VISIBLE));
  protected readonly shown = computed(() =>
    this.expanded() ? this.entries() : this.entries().slice(0, VISIBLE),
  );
}
