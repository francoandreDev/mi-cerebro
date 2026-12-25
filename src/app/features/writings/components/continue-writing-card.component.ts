import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import { IconComponent } from '@shared/icon/icon.component';
import { McShortDatePipe } from '@shared/pipes/mc-date.pipe';

import type { WritingSummary } from '../models/writing.types';

// The last writing you touched, on paper, one click away from going on.
@Component({
  selector: 'mc-continue-writing-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, McShortDatePipe],
  template: `
    <div class="text">
      <span class="when">{{
        i18n.t('writings.shelf.continue.when', { when: writing().updatedAt | mcShortDate: 'ago' })
      }}</span>
      <h2>{{ writing().title || i18n.t('writings.untitledTitle') }}</h2>
      <p>{{ writing().preview || i18n.t('writings.shelf.cardEmpty') }}</p>
    </div>
    <button type="button" class="mc-btn mc-btn--primary" (click)="open.emit()">
      <mc-icon name="arrow-right" />
      {{ i18n.t('writings.shelf.continue.cta') }}
    </button>
  `,
  styles: `
    /* why: a sheet of paper in both themes, so its ink doesn't follow the tokens. */
    :host {
      display: flex;
      flex-wrap: wrap;
      gap: 24px;
      align-items: flex-end;
      padding: 28px 32px;
      border-radius: 12px;
      background: var(--mc-paper-bg);
      color: var(--mc-paper-fg);
    }
    .text {
      display: flex;
      flex: 1 1 380px;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
    }
    .when {
      color: var(--mc-paper-muted);
      font-size: 14px;
    }
    h2 {
      margin: 0;
      font: 600 38px / 1.1 var(--mc-font-serif);
      overflow-wrap: anywhere;
    }
    p {
      display: -webkit-box;
      max-width: 60ch;
      margin: 0;
      overflow: hidden;
      font: 19px / 1.55 var(--mc-font-serif);
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
    }
    @media (max-width: 640px) {
      :host {
        gap: 18px;
        padding: 22px 20px;
      }
      .text {
        flex-basis: 100%;
      }
      h2 {
        font-size: 30px;
      }
    }
  `,
})
export class ContinueWritingCardComponent {
  readonly writing = input.required<WritingSummary>();
  readonly open = output<void>();
  protected readonly i18n = inject(I18nService);
}
