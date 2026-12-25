import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Whole number saved on Enter or when leaving the field; out-of-range values are corrected in view. */
@Component({
  selector: 'mc-number-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <input
      type="number"
      inputmode="numeric"
      step="1"
      [min]="min()"
      [max]="max()"
      [value]="value()"
      [attr.aria-label]="label()"
      (change)="commit($event)"
    />
    <span aria-hidden="true">{{ unit() }}</span>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--mc-fg-muted);
      font-size: 14px;
    }
    input {
      width: 92px;
      min-height: 40px;
      padding: 0 10px;
      border: 1px solid var(--mc-border-default);
      border-radius: var(--mc-radius-md);
      background: var(--mc-bg-surface);
      color: var(--mc-fg-primary);
      font-size: 14px;
    }
    @media (max-width: 640px) {
      input {
        font-size: 16px;
      }
    }
  `,
})
export class NumberFieldComponent {
  readonly value = input.required<number>();
  readonly min = input.required<number>();
  readonly max = input.required<number>();
  readonly label = input.required<string>();
  readonly unit = input('');
  readonly saved = output<number>();

  protected commit(event: Event): void {
    const field = event.target as HTMLInputElement;
    const typed = Number(field.value);
    const usable = field.value.trim() !== '' && Number.isFinite(typed);
    const next = usable
      ? Math.max(this.min(), Math.min(this.max(), Math.round(typed)))
      : this.value();
    field.value = String(next);
    if (next !== this.value()) this.saved.emit(next);
  }
}
