import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';

/** The idea of a variant in one drawing: it leaves Principal and may come back. */
@Component({
  selector: 'mc-variant-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      class="wide"
      viewBox="0 0 960 220"
      role="img"
      [attr.aria-label]="i18n.t('backup.variants.map.aria')"
    >
      <path class="main" d="M20 150H940" />
      <path class="branch" [style.stroke]="color()" d="M250 150C330 150 320 60 400 60H640" />
      <path class="branch back" [style.stroke]="color()" d="M640 60C720 60 710 150 790 150" />
      @for (x of [90, 250, 500, 790]; track x) {
        <circle [attr.cx]="x" cy="150" r="9" />
      }
      <text x="20" y="195">{{ principal() }}</text>
      <text x="400" y="36">{{ name() }}</text>
      <text x="745" y="195">{{ i18n.t('backup.variants.map.join') }}</text>
    </svg>
    <svg
      class="narrow"
      viewBox="0 0 340 190"
      role="img"
      [attr.aria-label]="i18n.t('backup.variants.map.aria')"
    >
      <path class="main" d="M8 130H332" />
      <path class="branch" [style.stroke]="color()" d="M78 130C112 130 100 56 136 56H206" />
      <path class="branch back" [style.stroke]="color()" d="M206 56C242 56 230 130 264 130" />
      @for (x of [30, 78, 170, 264]; track x) {
        <circle [attr.cx]="x" cy="130" r="7" />
      }
      <text x="8" y="168">{{ principal() }}</text>
      <text x="171" y="34" text-anchor="middle">{{ name() }}</text>
      <text x="332" y="168" text-anchor="end">{{ i18n.t('backup.variants.map.join') }}</text>
    </svg>
  `,
  styles: `
    :host {
      display: block;
    }
    svg {
      display: block;
      width: 100%;
      height: auto;
    }
    .narrow {
      display: none;
    }
    path {
      fill: none;
      stroke-linecap: round;
    }
    .main {
      stroke: var(--mc-accent-primary);
      stroke-width: 8;
    }
    .branch {
      stroke-width: 6;
    }
    .back {
      stroke-width: 4;
      stroke-dasharray: 4 12;
    }
    circle {
      fill: var(--mc-bg-base);
      stroke: var(--mc-accent-primary);
      stroke-width: 4;
    }
    text {
      fill: var(--mc-fg-primary);
      font-size: 17px;
    }
    .narrow text {
      font-size: 14px;
    }
    @media (max-width: 640px) {
      .wide {
        display: none;
      }
      .narrow {
        display: block;
      }
    }
  `,
})
export class VariantMapComponent {
  protected readonly i18n = inject(I18nService);

  readonly principal = input.required<string>();
  readonly name = input.required<string>();
  readonly color = input.required<string>();
}
