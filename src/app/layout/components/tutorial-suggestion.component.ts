import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import { TutorialService } from '@core/tutorials/tutorial.service';

// why: non-modal replacement for the auto-opening spotlight — a corner card that never
//      dims or blocks the page and is gone for good once dismissed.
@Component({
  selector: 'mc-tutorial-suggestion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (tutorials.suggestion() && !tutorials.active()) {
      <aside class="card" role="status">
        <p class="text">{{ i18n.t('tutorial.suggestion.text') }}</p>
        <div class="actions">
          <button type="button" class="accept" (click)="tutorials.acceptSuggestion()">
            {{ i18n.t('tutorial.suggestion.accept') }}
          </button>
          <button type="button" class="dismiss" (click)="tutorials.dismissSuggestion()">
            {{ i18n.t('tutorial.suggestion.dismiss') }}
          </button>
        </div>
      </aside>
    }
  `,
  styles: `
    .card {
      position: fixed;
      left: calc(56px + var(--mc-space-4, 16px));
      bottom: calc(var(--mc-mini-player-h, 0px) + var(--mc-space-4, 16px));
      z-index: 60;
      max-width: 280px;
      padding: var(--mc-space-3);
      display: flex;
      flex-direction: column;
      gap: var(--mc-space-2);
      background: var(--mc-bg-elevated);
      border: 1px solid var(--mc-border-default);
      border-radius: var(--mc-radius-md);
      box-shadow: var(--mc-shadow-md);
      color: var(--mc-fg-primary);
    }
    .text {
      margin: 0;
      font-size: var(--mc-font-size-sm);
    }
    .actions {
      display: flex;
      gap: var(--mc-space-2);
    }
    .accept,
    .dismiss {
      padding: 6px var(--mc-space-3);
      border-radius: var(--mc-radius-pill);
      border: 1px solid var(--mc-border-default);
      background: transparent;
      color: var(--mc-fg-primary);
      font-size: var(--mc-font-size-sm);
      cursor: pointer;
    }
    .accept {
      background: var(--mc-accent-primary);
      border-color: var(--mc-accent-primary);
      color: var(--mc-accent-fg);
    }
    .accept:focus-visible,
    .dismiss:focus-visible {
      outline: 2px solid var(--mc-focus-ring);
      outline-offset: 2px;
    }
    @media (max-width: 480px) {
      .card {
        left: var(--mc-space-3);
        right: calc(2.25rem + var(--mc-space-4) * 2);
        max-width: none;
      }
    }
  `,
})
export class TutorialSuggestionComponent {
  protected readonly tutorials = inject(TutorialService);
  protected readonly i18n = inject(I18nService);
}
