import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import { SettingsService } from '@core/settings/settings.service';
import type { Settings, ThemeOverride } from '@core/settings/settings.types';
import { DEFAULT_ACCENT_ID, DEFAULT_BG_HUE } from '@core/theme/theme-palette';
import { ThemeService } from '@core/theme/theme.service';

import { ThemeCardComponent } from '../components/theme-card.component';
import { ThemeEditorComponent } from '../components/theme-editor.component';
import { THEME_SAMPLES, autoSample, customSample } from '../utils/theme-samples';

type Custom = Pick<Settings['theme'], 'customBgHue' | 'customBgSatLevel' | 'customAccentId'>;

@Component({
  selector: 'mc-appearance-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ThemeCardComponent, ThemeEditorComponent],
  template: `
    <div
      class="cards"
      role="group"
      data-tutorial="setting-theme"
      [attr.aria-label]="i18n.t('backup.settings.theme')"
    >
      @for (card of cards(); track card.key) {
        <mc-theme-card
          [name]="card.name"
          [sample]="card.sample"
          [selected]="selected() === card.key"
          (choose)="onChoose(card.key)"
        />
      }
    </div>
    @if (selected() === 'custom') {
      <mc-theme-editor
        [base]="theme().override"
        [resolved]="resolved()"
        [hue]="theme().customBgHue ?? defaultHue()"
        [level]="theme().customBgSatLevel ?? 'mid'"
        [accentId]="theme().customAccentId ?? defaultAccent"
        (baseChange)="settings.setThemeOverride($event)"
        (hueChange)="settings.setCustomBgHue($event)"
        (levelChange)="settings.setCustomBgSatLevel($event)"
        (accentChange)="settings.setCustomAccentId($event)"
        (resetAll)="onReset()"
      />
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 14px;
    }
    @media (max-width: 640px) {
      .cards {
        grid-template-columns: 1fr 1fr;
      }
    }
  `,
})
export class AppearanceSectionContainer {
  protected readonly i18n = inject(I18nService);
  protected readonly settings = inject(SettingsService);
  protected readonly resolved = inject(ThemeService).resolved;

  protected readonly defaultAccent = DEFAULT_ACCENT_ID;
  protected readonly defaultHue = computed(() => DEFAULT_BG_HUE[this.resolved()]);
  protected readonly theme = computed(() => this.settings.state().theme);
  private readonly editing = signal(false);
  // why: picking a plain theme drops the custom colors; keeping the last ones lets
  //      the person go back to them by choosing "Crear el tuyo" again.
  private lastCustom: Custom = {};

  private readonly isCustom = computed(() => {
    const t = this.theme();
    return (
      t.customBgHue !== undefined ||
      t.customBgSatLevel !== undefined ||
      t.customAccentId !== undefined
    );
  });

  protected readonly selected = computed<ThemeOverride | 'custom'>(() =>
    this.isCustom() || this.editing() ? 'custom' : this.theme().override,
  );

  protected readonly cards = computed(() => {
    const t = this.theme();
    return [
      {
        key: 'dark' as const,
        name: this.i18n.t('settings.theme.option.dark'),
        sample: THEME_SAMPLES.dark,
      },
      {
        key: 'light' as const,
        name: this.i18n.t('settings.theme.option.light'),
        sample: THEME_SAMPLES.light,
      },
      {
        key: 'custom' as const,
        name: this.i18n.t('backup.settings.theme.custom'),
        sample: customSample(this.resolved(), t.customBgHue, t.customBgSatLevel, this.isCustom()),
      },
      {
        key: 'auto' as const,
        name: this.i18n.t('settings.theme.option.auto'),
        sample: autoSample(this.resolved()),
      },
    ];
  });

  protected onChoose(key: ThemeOverride | 'custom'): void {
    if (key === this.selected()) return;
    if (key === 'custom') {
      this.editing.set(true);
      this.apply(this.lastCustom);
      return;
    }
    const { customBgHue, customBgSatLevel, customAccentId } = this.theme();
    this.lastCustom = {
      ...(customBgHue !== undefined ? { customBgHue } : {}),
      ...(customBgSatLevel ? { customBgSatLevel } : {}),
      ...(customAccentId ? { customAccentId } : {}),
    };
    this.editing.set(false);
    this.apply({});
    this.settings.setThemeOverride(key);
  }

  protected onReset(): void {
    this.apply({});
    this.editing.set(true);
  }

  private apply(custom: Custom): void {
    this.settings.setCustomBgHue(custom.customBgHue);
    this.settings.setCustomBgSatLevel(custom.customBgSatLevel);
    this.settings.setCustomAccentId(custom.customAccentId);
  }
}
