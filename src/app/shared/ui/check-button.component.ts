import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { IconComponent } from '@shared/icon/icon.component';

// why: a real button with role=checkbox instead of a native checkbox — it lives
//      inside clickable rows, so it stops the click from also opening the row.
@Component({
  selector: 'mc-check-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <button
      type="button"
      role="checkbox"
      [attr.aria-checked]="checked()"
      [attr.aria-label]="label()"
      [title]="label()"
      [disabled]="disabled()"
      (click)="onClick($event)"
      (keydown.enter)="$event.stopPropagation()"
      (keydown.space)="$event.stopPropagation()"
    >
      <span class="box">
        @if (checked()) {
          <mc-icon name="check" />
        }
      </span>
    </button>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
    }
    button {
      display: grid;
      place-items: center;
      width: 32px;
      height: 32px;
      min-height: 0;
      margin: -5px;
    }
    .box {
      display: grid;
      place-items: center;
      width: 22px;
      height: 22px;
      border: 1.5px solid var(--mc-fg-muted);
      border-radius: 6px;
      color: var(--mc-bg-base);
      font-size: 16px;
    }
    button:hover:not(:disabled) .box {
      border-color: var(--mc-success-text);
    }
    button[aria-checked='true'] .box {
      border-color: var(--mc-success-text);
      background: var(--mc-success-text);
    }
    button:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    @media (pointer: coarse) {
      button {
        width: 44px;
        height: 44px;
        margin: -11px;
      }
    }
  `,
})
export class CheckButtonComponent {
  readonly checked = input.required<boolean>();
  /** Full accessible name, e.g. "Marcar Pagar el alquiler como hecha". */
  readonly label = input.required<string>();
  readonly disabled = input(false);
  readonly toggled = output<boolean>();

  protected onClick(event: Event): void {
    event.stopPropagation();
    this.toggled.emit(!this.checked());
  }
}
