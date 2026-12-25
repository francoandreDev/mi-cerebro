import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { HIGHLIGHT_SWATCHES, highlightHexFor } from '@core/theme/highlight-palette';
import { ThemeService } from '@core/theme/theme.service';
import { BgColorDirective } from '@shared/directives/bg-color.directive';
import { IconComponent } from '@shared/icon/icon.component';

// why: HighlightSwatch.nameKey is a template-literal type so the palette
//      module stays decoupled from the exact TranslationKey union; this
//      map narrows each known id back to a literal key the template can
//      pass to `t()` without a type assertion.
const SWATCH_LABELS: Record<string, TranslationKey> = {
  yellow: 'editor.highlight.color.yellow',
  green: 'editor.highlight.color.green',
  blue: 'editor.highlight.color.blue',
  rose: 'editor.highlight.color.rose',
  violet: 'editor.highlight.color.violet',
};

@Component({
  selector: 'mc-highlight-swatches',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BgColorDirective, IconComponent],
  template: `
    <div class="swatches" role="group" [attr.aria-label]="t('editor.highlight.button')">
      @for (sw of swatches; track sw.id) {
        <button
          type="button"
          class="swatch"
          [mcBgColor]="hex(sw.id)"
          [attr.aria-label]="label(sw.id)"
          [attr.aria-pressed]="active() === sw.id"
          [title]="label(sw.id)"
          (click)="pick.emit(sw.id)"
        ></button>
      }
      <button
        type="button"
        class="swatch clear"
        [attr.aria-label]="t('editor.highlight.clear')"
        [title]="t('editor.highlight.clear')"
        (click)="pick.emit(null)"
      >
        <mc-icon name="x" />
      </button>
    </div>
  `,
  styles: `
    .swatches {
      display: flex;
      gap: 6px;
    }
    .swatch {
      width: 28px;
      min-height: 28px;
      height: 28px;
      padding: 0;
      border: 1px solid var(--mc-border-strong);
      border-radius: var(--mc-radius-sm);
      cursor: pointer;
    }
    .swatch[aria-pressed='true'] {
      border: 2px solid var(--mc-fg-primary);
    }
    .clear {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--mc-fg-muted);
    }
  `,
})
export class HighlightSwatchesComponent {
  readonly active = input<string | null>(null);
  readonly pick = output<string | null>();

  protected readonly swatches = HIGHLIGHT_SWATCHES;
  private readonly i18n = inject(I18nService);
  private readonly theme = inject(ThemeService);

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }
  protected hex(id: string): string {
    return highlightHexFor(this.theme.resolved(), id) ?? '#888';
  }
  protected label(id: string): string {
    return this.t(SWATCH_LABELS[id] ?? 'editor.highlight.button');
  }
}
