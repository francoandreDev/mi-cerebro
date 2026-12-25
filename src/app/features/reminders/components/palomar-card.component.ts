import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';

import type { ReminderSummary } from '../models/reminder.types';
import type { ReminderRow } from '../utils/reminder-rows';
import { PalomaBirdComponent } from './paloma-bird.component';

const MAX_BIRDS = 12;

@Component({
  selector: 'mc-palomar-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PalomaBirdComponent],
  template: `
    <h2>{{ i18n.t('today.palomar.title') }}</h2>
    <p>{{ text() }}</p>
    @if (birds().length > 0) {
      <div class="birds">
        @for (row of birds(); track row.summary.id) {
          <button
            type="button"
            [attr.aria-label]="i18n.t('today.reminders.open', { title: row.title })"
            [title]="row.title"
            (click)="open.emit(row.summary)"
          >
            <mc-paloma-bird [reminder]="row.summary" />
          </button>
        }
      </div>
    }
  `,
  styles: `
    /* why: the palomar is wood in both themes, so its text comes from the same
       material tokens and not from the page foreground. */
    :host {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 20px;
      border-radius: 12px;
      background: var(--mc-garden-planter-wood-bg);
      color: var(--mc-garden-petal-default);
    }
    h2 {
      font-size: 18px;
      font-weight: 600;
    }
    p {
      font-size: 14px;
    }
    .birds {
      display: flex;
      flex-wrap: wrap;
      gap: 2px;
      margin: -4px -4px -6px;
    }
    button {
      padding: 6px 4px;
      border-radius: var(--mc-radius-md);
    }
    button:hover {
      background: color-mix(in srgb, var(--mc-garden-petal-default) 16%, transparent);
    }
  `,
})
export class PalomarCardComponent {
  readonly rows = input.required<readonly ReminderRow[]>();
  readonly open = output<ReminderSummary>();

  protected readonly i18n = inject(I18nService);
  protected readonly birds = computed(() => this.rows().slice(0, MAX_BIRDS));

  protected readonly text = computed(() => {
    const waiting = this.rows().filter((r) => r.waiting).length;
    const flying = this.rows().length - waiting;
    if (waiting + flying === 0) return this.i18n.t('today.palomar.empty');
    const doves = this.i18n.t(
      (flying || waiting) === 1 ? 'today.palomar.dove.one' : 'today.palomar.dove.many',
      { n: flying || waiting },
    );
    if (flying === 0) return this.i18n.t('today.palomar.onlyWaiting', { doves });
    if (waiting === 0) return this.i18n.t('today.palomar.onlyFlying', { doves });
    return this.i18n.t('today.palomar.both', { doves, waiting });
  });
}
