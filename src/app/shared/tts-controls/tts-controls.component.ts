import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { TtsAction, TtsPaneState } from '@core/tts/tts.types';
import { IconComponent } from '@shared/icon/icon.component';

const RATE_STEPS = [0.75, 1, 1.25, 1.5, 1.75, 2] as const;

// Content of the reading-aloud panel; whoever shows it decides when it is open.
@Component({
  selector: 'mc-tts-controls',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <div class="buttons">
      <button type="button" class="mc-btn" (click)="action.emit({ kind: 'toggle' })">
        <mc-icon [name]="playing() ? 'pause' : 'play'" />
        {{ t(toggleKey()) }}
      </button>
      @if (state().speaking) {
        <button type="button" class="mc-btn" (click)="action.emit({ kind: 'stop' })">
          {{ t('books.tts.stop') }}
        </button>
      }
    </div>
    <label>
      <span>{{ t('books.tts.rate') }}</span>
      <select #rate (change)="setRate(rate.value)">
        @for (step of rateSteps; track step) {
          <option [value]="step" [selected]="step === state().prefs.rate">{{ step }}×</option>
        }
      </select>
    </label>
    <label>
      <span>{{ t('books.tts.voice') }}</span>
      <select #voice (change)="setVoice(voice.value)">
        <option value="" [selected]="!state().prefs.voiceURI">
          {{ t('books.tts.voiceDefault') }}
        </option>
        @for (v of state().voices; track v.uri) {
          <option [value]="v.uri" [selected]="v.uri === state().prefs.voiceURI">
            {{ v.label }}
          </option>
        }
      </select>
    </label>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 12px;
      font-size: 14px;
    }
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    label {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    label span {
      color: var(--mc-fg-muted);
    }
    select {
      flex: 0 1 190px;
      min-width: 0;
      min-height: 36px;
    }
  `,
})
export class TtsControlsComponent {
  readonly state = input.required<TtsPaneState>();
  readonly action = output<TtsAction>();

  protected readonly rateSteps = RATE_STEPS;
  protected readonly playing = computed(() => this.state().speaking && !this.state().paused);
  protected readonly toggleKey = computed<TranslationKey>(() => {
    if (this.playing()) return 'books.tts.pause';
    return this.state().speaking ? 'books.tts.resume' : 'books.tts.play';
  });

  private readonly i18n = inject(I18nService);
  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected setRate(value: string): void {
    this.action.emit({ kind: 'prefs', prefs: { ...this.state().prefs, rate: Number(value) } });
  }
  protected setVoice(value: string): void {
    this.action.emit({ kind: 'prefs', prefs: { ...this.state().prefs, voiceURI: value || null } });
  }
}
