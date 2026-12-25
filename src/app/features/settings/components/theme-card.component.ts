import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export interface ThemeSample {
  readonly background: string;
  readonly surface: string;
  readonly ink: string;
}

/** A theme painted with its own colors, not with the active ones. */
@Component({
  selector: 'mc-theme-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.--card-bg]': 'sample().background',
    '[style.--card-surface]': 'sample().surface',
    '[style.--card-ink]': 'sample().ink',
  },
  template: `
    <button type="button" [attr.aria-pressed]="selected()" (click)="choose.emit()">
      <span class="sample" aria-hidden="true"></span>
      {{ name() }}
    </button>
  `,
  styles: `
    :host {
      display: block;
    }
    button {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      width: 100%;
      height: 100%;
      min-height: 120px;
      padding: 14px;
      border: 2px solid var(--mc-border-default);
      border-radius: 10px;
      background: var(--card-bg);
      color: var(--card-ink);
      font-size: 15px;
      font-weight: 600;
      text-align: left;
    }
    button:hover {
      border-color: var(--mc-fg-muted);
    }
    button[aria-pressed='true'] {
      border-color: var(--mc-accent-primary);
    }
    .sample {
      display: block;
      height: 44px;
      border-radius: 6px;
      background: var(--card-surface);
    }
  `,
})
export class ThemeCardComponent {
  readonly name = input.required<string>();
  readonly sample = input.required<ThemeSample>();
  readonly selected = input(false);
  readonly choose = output<void>();
}
