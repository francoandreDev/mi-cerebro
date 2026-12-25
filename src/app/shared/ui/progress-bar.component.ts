import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'mc-progress-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="track"
      role="progressbar"
      aria-valuemin="0"
      aria-valuemax="100"
      [attr.aria-valuenow]="percent()"
      [attr.aria-label]="label()"
    >
      <div class="fill" [style.width.%]="percent()"></div>
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .track {
      height: 6px;
      overflow: hidden;
      border-radius: 6px;
      background: var(--mc-bg-hover);
    }
    .fill {
      height: 100%;
      background: var(--mc-progress-color, var(--mc-accent-primary));
      transition: width 160ms ease;
    }
    @media (prefers-reduced-motion: reduce) {
      .fill {
        transition: none;
      }
    }
  `,
})
export class ProgressBarComponent {
  /** 0 to 100; out-of-range values are clamped. */
  readonly value = input.required<number>();
  readonly label = input.required<string>();

  protected readonly percent = computed(() =>
    Math.round(Math.min(100, Math.max(0, this.value() || 0))),
  );
}
