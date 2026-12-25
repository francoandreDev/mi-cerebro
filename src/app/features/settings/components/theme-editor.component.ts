import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { BgSatLevel, ThemeOverride } from '@core/settings/settings.types';
import { ACCENT_FG, ACCENT_PALETTE, accentHexFor, reportContrast } from '@core/theme/theme-palette';
import type { ResolvedTheme } from '@core/theme/theme.types';
import { BgColorDirective } from '@shared/directives/bg-color.directive';
import { SegmentedComponent, type SegmentedOption } from '@shared/ui/segmented.component';

@Component({
  selector: 'mc-theme-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BgColorDirective, SegmentedComponent],
  template: `
    <div class="line">
      <span>{{ i18n.t('backup.settings.theme.base') }}</span>
      <mc-segmented
        [label]="i18n.t('backup.settings.theme.base')"
        [options]="bases()"
        [value]="base()"
        (valueChange)="baseChange.emit(asBase($event))"
      />
    </div>
    <label class="line">
      <span>{{ i18n.t('settings.theme.bgHue.label') }}</span>
      <input
        #range
        type="range"
        min="0"
        max="359"
        [value]="hue()"
        (input)="hueChange.emit(+range.value)"
      />
    </label>
    <div class="line">
      <span>{{ i18n.t('settings.theme.bgSat.label') }}</span>
      <mc-segmented
        [label]="i18n.t('settings.theme.bgSat.label')"
        [options]="levels()"
        [value]="level()"
        (valueChange)="levelChange.emit(asLevel($event))"
      />
    </div>
    <div class="line">
      <span>{{ i18n.t('settings.theme.accent.label') }}</span>
      <div class="swatches">
        @for (accent of accents; track accent.id) {
          <button
            type="button"
            [mcBgColor]="hex(accent.id)"
            [attr.aria-label]="i18n.t(accentName(accent.nameKey))"
            [title]="i18n.t(accentName(accent.nameKey))"
            [attr.aria-pressed]="accent.id === accentId()"
            (click)="accentChange.emit(accent.id)"
          ></button>
        }
      </div>
    </div>
    <div class="foot">
      <p>
        {{ i18n.t('settings.theme.accent.contrast') }}: {{ contrast().ratio.toFixed(2) }} ({{
          grade()
        }})
      </p>
      <button type="button" class="mc-btn" (click)="resetAll.emit()">
        {{ i18n.t('settings.theme.reset') }}
      </button>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: 20px;
      border: 1px solid var(--mc-border-default);
      border-radius: 12px;
      background: var(--mc-bg-surface);
    }
    .line {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 16px;
      font-size: 14px;
    }
    .line > span {
      flex: 0 0 130px;
    }
    input {
      flex: 1 1 180px;
      min-width: 0;
    }
    .swatches {
      display: flex;
      flex: 1 1 180px;
      flex-wrap: wrap;
      gap: 8px;
    }
    .swatches button {
      width: 32px;
      height: 32px;
      border: 2px solid transparent;
      border-radius: 50%;
    }
    .swatches [aria-pressed='true'] {
      border-color: var(--mc-bg-surface);
      box-shadow: 0 0 0 2px var(--mc-fg-primary);
    }
    .foot {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    p {
      color: var(--mc-fg-muted);
      font-size: 14px;
    }
  `,
})
export class ThemeEditorComponent {
  protected readonly i18n = inject(I18nService);

  readonly base = input.required<ThemeOverride>();
  readonly resolved = input.required<ResolvedTheme>();
  readonly hue = input.required<number>();
  readonly level = input.required<BgSatLevel>();
  readonly accentId = input.required<string>();
  readonly baseChange = output<ThemeOverride>();
  readonly hueChange = output<number>();
  readonly levelChange = output<BgSatLevel>();
  readonly accentChange = output<string>();
  readonly resetAll = output<void>();

  protected readonly accents = ACCENT_PALETTE;
  protected readonly bases = computed<readonly SegmentedOption[]>(() =>
    (['dark', 'light', 'auto'] as const).map((v) => ({
      value: v,
      label: this.i18n.t(`settings.theme.option.${v}`),
    })),
  );
  protected readonly levels = computed<readonly SegmentedOption[]>(() =>
    (['low', 'mid', 'high'] as const).map((v) => ({
      value: v,
      label: this.i18n.t(`settings.theme.bgSat.${v}`),
    })),
  );
  protected readonly contrast = computed(() =>
    reportContrast(this.hex(this.accentId()), ACCENT_FG[this.resolved()]),
  );
  protected readonly grade = computed(() => {
    const report = this.contrast();
    if (report.passesAAA) return 'AAA';
    return report.passesAA ? 'AA' : this.i18n.t('settings.theme.wcag.fail');
  });

  protected hex(id: string): string {
    return accentHexFor(this.resolved(), id);
  }

  protected accentName(key: string): TranslationKey {
    return key as TranslationKey;
  }

  protected asBase(value: string): ThemeOverride {
    return value as ThemeOverride;
  }

  protected asLevel(value: string): BgSatLevel {
    return value as BgSatLevel;
  }
}
