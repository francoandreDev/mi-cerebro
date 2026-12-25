import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import { TutorialService } from '@core/tutorials/tutorial.service';

// why: non-modal replacement for the auto-opening spotlight. Its own row under the page,
//      so it can wait for an answer without covering anything; gone once dismissed.
@Component({
  selector: 'mc-tutorial-suggestion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display: block; flex: none' },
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
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--mc-space-3);
      padding: var(--mc-space-2) 24px;
      background: var(--mc-bg-surface);
      border-top: 1px solid var(--mc-border-default);
      color: var(--mc-fg-primary);
    }
    .text {
      margin: 0;
      font-size: var(--mc-font-size-sm);
    }
    .actions {
      display: flex;
      flex: none;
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
    @media (max-width: 640px) {
      .card {
        padding: var(--mc-space-2) var(--mc-space-3);
      }
    }
  `,
})
export class TutorialSuggestionComponent {
  protected readonly tutorials = inject(TutorialService);
  protected readonly i18n = inject(I18nService);
}
