import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import { TextFieldComponent } from '@shared/ui/text-field.component';

import type { ReminderFilter } from '../utils/reminder-rows';

@Component({
  selector: 'mc-reminder-filters',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TextFieldComponent],
  template: `
    <mc-text-field
      class="text"
      [placeholder]="i18n.t('reminders.searchPlaceholder')"
      [value]="filter().query"
      (valueChange)="patch({ query: $event })"
    />
    <label>
      <span>{{ i18n.t('reminders.dateFrom') }}</span>
      <input #from type="date" [value]="filter().from" (input)="patch({ from: from.value })" />
    </label>
    <label>
      <span>{{ i18n.t('reminders.dateTo') }}</span>
      <input #to type="date" [value]="filter().to" (input)="patch({ to: to.value })" />
    </label>
    <button
      type="button"
      class="mc-btn"
      [class.on]="byCategory()"
      [attr.aria-pressed]="byCategory()"
      (click)="byCategoryChange.emit(!byCategory())"
    >
      {{ i18n.t('reminders.category.toggle') }}
    </button>
    @if (filter().from || filter().to) {
      <button type="button" class="mc-btn mc-btn--quiet" (click)="patch({ from: '', to: '' })">
        {{ i18n.t('reminders.dateClear') }}
      </button>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
    }
    .text {
      flex: 1 1 240px;
    }
    label {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--mc-fg-muted);
      font-size: 14px;
    }
    input {
      min-height: 40px;
      padding: 0 10px;
      font-size: 14px;
    }
    .on {
      border-color: var(--mc-accent-text);
      background: var(--mc-bg-selected);
    }
    @media (max-width: 640px) {
      label {
        flex: 1 1 100%;
      }
      label span {
        flex: 0 0 48px;
      }
      input {
        flex: 1;
        min-width: 0;
        font-size: 16px;
      }
    }
  `,
})
export class ReminderFiltersComponent {
  readonly filter = model.required<ReminderFilter>();
  readonly byCategory = input.required<boolean>();
  readonly byCategoryChange = output<boolean>();

  protected readonly i18n = inject(I18nService);
  private readonly field = viewChild.required(TextFieldComponent);

  focus(): void {
    this.field().focus();
  }

  protected patch(change: Partial<ReminderFilter>): void {
    this.filter.update((f) => ({ ...f, ...change }));
  }
}
