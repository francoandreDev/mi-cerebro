import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { OnboardingStep } from '@core/onboarding/onboarding.types';
import { IconComponent } from '@shared/icon/icon.component';

@Component({
  selector: 'mc-onboarding-checklist',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <section class="mc-panel onboarding" aria-labelledby="onboarding-title">
      <header class="head">
        <div>
          <h2 class="mc-section-title" id="onboarding-title">{{ t('home.onboarding.title') }}</h2>
          <p class="subtitle">
            {{ t('home.onboarding.progress', { done: completedCount(), total: total() }) }}
          </p>
        </div>
        <button type="button" class="mc-btn mc-btn--quiet" (click)="dismiss.emit()">
          {{ t('home.onboarding.dismiss') }}
        </button>
      </header>
      <ol class="list">
        @for (item of items(); track item.id) {
          <li>
            <button
              type="button"
              class="step"
              [class.done]="item.done"
              (click)="itemClick.emit(item)"
            >
              <mc-icon
                [name]="item.done ? 'check-square' : 'circle-dashed'"
                aria-hidden="true"
                class="step-icon"
              />
              <span class="step-text">
                <span class="step-title">{{ t(item.titleKey) }}</span>
                <span class="step-desc">{{ t(item.descriptionKey) }}</span>
              </span>
            </button>
          </li>
        }
      </ol>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }
    .onboarding {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 16px;
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .subtitle,
    .step-desc {
      color: var(--mc-fg-muted);
      font-size: 13px;
    }
    .list {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
      gap: 4px 16px;
    }
    .step {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      width: 100%;
      height: 100%;
      margin: 0 -8px;
      padding: 8px;
      border-radius: var(--mc-radius-md);
      text-align: left;
    }
    .step:hover {
      background: var(--mc-bg-hover);
    }
    .step-icon {
      flex: none;
      margin-top: 2px;
      color: var(--mc-accent-text);
      font-size: 18px;
    }
    .done .step-icon {
      color: var(--mc-success-text);
    }
    .step-text {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    .step-title {
      font-size: 15px;
    }
    .done .step-title {
      color: var(--mc-fg-muted);
      text-decoration: line-through;
    }
  `,
})
export class OnboardingChecklistComponent {
  readonly items = input.required<readonly OnboardingStep[]>();
  readonly completedCount = input.required<number>();
  readonly total = input.required<number>();

  readonly itemClick = output<OnboardingStep>();
  readonly dismiss = output<void>();

  private readonly i18n = inject(I18nService);

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }
}
