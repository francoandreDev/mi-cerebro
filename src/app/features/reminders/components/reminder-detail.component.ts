import { ChangeDetectionStrategy, Component, inject, input, model, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { Tag } from '@core/tags/tag.types';
import { IconComponent } from '@shared/icon/icon.component';
import { TagPickerComponent } from '@shared/tags/tag-picker.component';

import type { ReminderDraft } from '../models/reminder-draft';
import type { ReminderRow } from '../utils/reminder-rows';

@Component({
  selector: 'mc-reminder-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, TagPickerComponent],
  host: { class: 'mc-panel' },
  templateUrl: './reminder-detail.component.html',
  styleUrl: './reminder-detail.component.css',
})
export class ReminderDetailComponent {
  readonly row = input.required<ReminderRow>();
  readonly draft = model.required<ReminderDraft>();
  readonly availableTags = input.required<readonly Tag[]>();
  readonly save = output<void>();
  readonly dismiss = output<void>();
  readonly duplicate = output<void>();
  readonly remove = output<void>();
  readonly addTag = output<string>();

  protected readonly i18n = inject(I18nService);
  protected readonly units = [
    { value: 'none', label: this.i18n.t('today.reminders.repeat.none') },
    { value: 'day', label: this.i18n.t('reminders.recurrence.day') },
    { value: 'week', label: this.i18n.t('reminders.recurrence.week') },
    { value: 'month', label: this.i18n.t('reminders.recurrence.month') },
    { value: 'year', label: this.i18n.t('reminders.recurrence.year') },
  ] as const;

  protected patch(change: Partial<ReminderDraft>): void {
    this.draft.update((d) => ({ ...d, ...change }));
  }

  protected setUnit(value: string): void {
    this.patch({ unit: value as ReminderDraft['unit'] });
  }

  protected setEvery(value: string): void {
    this.patch({ every: Math.max(1, Math.floor(Number(value) || 1)) });
  }

  protected removeTag(id: string): void {
    this.patch({ tags: this.draft().tags.filter((tag) => tag !== id) });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.save.emit();
  }
}
