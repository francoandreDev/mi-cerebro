import {
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import { SettingsService } from '@core/settings/settings.service';
import { IconComponent } from '@shared/icon/icon.component';
import { shortDate } from '@shared/utils/short-date';

// A date that reads as plain text ("Sin fecha", "21 dic") and turns into a
// native date input when pressed. Value and output are `YYYY-MM-DD` or null.
@Component({
  selector: 'mc-entity-date',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    @if (editing()) {
      <input
        #field
        type="date"
        [value]="value() ?? ''"
        [attr.aria-label]="label()"
        (change)="onChange($event)"
        (blur)="editing.set(false)"
        (keydown.enter)="editing.set(false)"
        (keydown.escape)="editing.set(false)"
      />
    } @else {
      <button
        type="button"
        class="text"
        [class.set]="value() !== null"
        [disabled]="!editable()"
        [attr.aria-label]="label() + ': ' + text()"
        (click)="edit()"
      >
        {{ text() }}
      </button>
      @if (value() !== null && editable()) {
        <button
          type="button"
          class="clear"
          [attr.aria-label]="i18n.t('entity.date.clear')"
          [title]="i18n.t('entity.date.clear')"
          (click)="valueChange.emit(null)"
        >
          <mc-icon name="x" />
        </button>
      }
    }
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 6px;
      min-height: 20px;
    }
    .text {
      font-size: 14px;
      color: var(--mc-fg-muted);
      text-align: left;
    }
    .text.set {
      color: var(--mc-fg-primary);
    }
    .text:hover:not(:disabled) {
      color: var(--mc-fg-primary);
      text-decoration: underline;
    }
    .text:disabled {
      cursor: default;
    }
    .clear {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 24px;
      min-height: 24px;
      color: var(--mc-fg-muted);
      font-size: 12px;
    }
    .clear:hover {
      color: var(--mc-fg-primary);
    }
    input {
      max-width: 100%;
      padding: 2px 6px;
      font-size: 14px;
    }
  `,
})
export class EntityDateComponent {
  readonly value = input.required<string | null>();
  /** Accessible name, e.g. "Fecha" or "Plazo". */
  readonly label = input.required<string>();
  readonly editable = input<boolean>(true);
  readonly valueChange = output<string | null>();

  protected readonly i18n = inject(I18nService);
  private readonly settings = inject(SettingsService);
  protected readonly editing = signal(false);
  protected readonly text = computed(() => {
    const value = this.value();
    return value
      ? shortDate(value, 'day', new Date(), this.settings.timezone())
      : this.i18n.t('entity.date.none');
  });
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  private readonly injector = inject(Injector);

  protected edit(): void {
    this.editing.set(true);
    afterNextRender(
      () => {
        const field = this.field()?.nativeElement;
        field?.focus();
        try {
          field?.showPicker();
        } catch {
          // why: needs a fresh user gesture; without it typing still works.
        }
      },
      { injector: this.injector },
    );
  }

  protected onChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    // why: while the year is being typed the input already reports valid dates
    //      ("0002-03-04"); only a complete year is worth saving.
    if (value.startsWith('0')) return;
    this.valueChange.emit(value || null);
  }
}
