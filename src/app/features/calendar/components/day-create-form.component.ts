import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';

import { ALL_CALENDAR_KINDS, type CalendarEventKind } from '@core/calendar/calendar-event.types';
import { I18nService } from '@core/i18n/i18n.service';
import type { CaptureDraft } from '@core/intents/dated-capture.service';
import { TextFieldComponent } from '@shared/ui/text-field.component';

@Component({
  selector: 'mc-day-create-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TextFieldComponent],
  template: `
    <label class="field">
      <span>{{ i18n.t('today.calendar.kind') }}</span>
      <select #kindSelect (change)="setKind(kindSelect.value)">
        @for (option of kinds; track option) {
          <option [value]="option" [selected]="option === kind()">
            {{ i18n.t(labels[option]) }}
          </option>
        }
      </select>
    </label>
    <mc-text-field
      icon="plus"
      [clearable]="false"
      [placeholder]="i18n.t('today.calendar.titlePlaceholder')"
      [disabled]="busy()"
      [(value)]="title"
      (submitted)="submit()"
    />
    @if (kind() === 'reminder') {
      <label class="field">
        <span>{{ i18n.t('today.calendar.time') }}</span>
        <input #timeInput type="time" [value]="time()" (input)="time.set(timeInput.value)" />
      </label>
    }
    <div class="actions">
      <button
        type="button"
        class="mc-btn mc-btn--primary"
        [disabled]="busy() || title().trim() === ''"
        (click)="submit()"
      >
        {{ i18n.t('today.calendar.add') }}
      </button>
      <button type="button" class="mc-btn mc-btn--quiet" (click)="dismiss.emit()">
        {{ i18n.t('today.calendar.cancel') }}
      </button>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .field {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      color: var(--mc-fg-muted);
      font-size: 14px;
    }
    select,
    input {
      min-height: 40px;
      padding: 0 10px;
      font-size: 14px;
    }
    .actions {
      display: flex;
      gap: 4px;
    }
  `,
})
export class DayCreateFormComponent {
  readonly day = input.required<string>();
  readonly initialKind = input<CalendarEventKind>('task');
  readonly busy = input(false);
  readonly create = output<CaptureDraft>();
  readonly dismiss = output<void>();

  protected readonly i18n = inject(I18nService);
  private readonly field = viewChild.required(TextFieldComponent);

  protected readonly kinds = ALL_CALENDAR_KINDS;
  protected readonly labels = {
    task: 'today.capture.task',
    goal: 'today.calendar.goal',
    reminder: 'today.capture.reminder',
    note: 'today.capture.note',
  } as const;
  protected readonly kind = linkedSignal(() => this.initialKind());
  protected readonly title = signal('');
  protected readonly time = signal('09:00');

  constructor() {
    afterNextRender(() => this.field().focus());
  }

  protected setKind(value: string): void {
    this.kind.set(value as CalendarEventKind);
  }

  protected submit(): void {
    const title = this.title().trim();
    if (title === '' || this.busy()) return;
    const time = this.kind() === 'reminder' ? this.time() || null : null;
    this.create.emit({ kind: this.kind(), title, day: this.day(), time });
  }
}
