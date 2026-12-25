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

import { isoDay } from '../services/task-buckets';

// The task's due dates as plain text, like mc-entity-date, but for a list of them.
@Component({
  selector: 'mc-due-dates-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    @for (d of rows(); track d.date) {
      <div class="row">
        <span class="date" [class.overdue]="d.overdue">{{ d.label }}</span>
        @if (editable()) {
          <button
            type="button"
            class="remove"
            [attr.aria-label]="i18n.t('tasks.due.removeOne', { date: d.label })"
            (click)="remove.emit(d.date)"
          >
            <mc-icon name="x" />
          </button>
        }
      </div>
    }
    @if (adding()) {
      <form (submit)="commit($event, field.value)">
        <input
          #field
          type="date"
          [min]="today()"
          [attr.aria-label]="i18n.t('tasks.due.add')"
          (keydown.escape)="adding.set(false)"
        />
        <button type="submit" class="mc-btn">{{ i18n.t('tasks.due.save') }}</button>
      </form>
    } @else if (editable()) {
      <button type="button" class="add" (click)="start()">
        {{ i18n.t(dates().length === 0 ? 'tasks.due.add' : 'tasks.due.addAnother') }}
      </button>
    } @else if (dates().length === 0) {
      {{ i18n.t('entity.date.none') }}
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 6px;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .date {
      color: var(--mc-fg-primary);
    }
    .date.overdue {
      color: var(--mc-danger-text);
    }
    .remove {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 24px;
      min-height: 24px;
      color: var(--mc-fg-muted);
      font-size: 12px;
    }
    .add {
      min-height: 24px;
      padding: 0;
      color: var(--mc-fg-muted);
      font-size: 14px;
      text-align: left;
    }
    .add:hover,
    .remove:hover {
      color: var(--mc-fg-primary);
    }
    .add:hover {
      text-decoration: underline;
    }
    form {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    input {
      min-width: 0;
      padding: 2px 8px;
      font-size: 14px;
    }
  `,
})
export class DueDatesPickerComponent {
  readonly dates = input.required<readonly string[]>();
  readonly editable = input<boolean>(true);
  readonly add = output<string>();
  readonly remove = output<string>();

  protected readonly i18n = inject(I18nService);
  private readonly settings = inject(SettingsService);
  private readonly injector = inject(Injector);
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  protected readonly adding = signal(false);

  protected readonly rows = computed(() => {
    const now = new Date();
    const today = this.today();
    return this.dates().map((date) => {
      const day = date.slice(0, 10);
      const overdue = day < today;
      const label = shortDate(day, overdue ? 'left' : 'day', now, this.settings.timezone());
      return { date, label, overdue };
    });
  });

  protected today(): string {
    return isoDay(new Date(), this.settings.timezone());
  }

  protected start(): void {
    this.adding.set(true);
    afterNextRender(() => this.field()?.nativeElement.focus(), { injector: this.injector });
  }

  protected commit(event: Event, value: string): void {
    event.preventDefault();
    if (value === '' || value < this.today()) return;
    if (!this.dates().includes(value)) this.add.emit(value);
    this.adding.set(false);
  }
}
