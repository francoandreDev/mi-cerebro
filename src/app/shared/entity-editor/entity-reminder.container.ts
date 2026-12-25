import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import {
  EntityReminderService,
  type EntityReminder,
} from '@core/reminders/entity-reminder.service';
import { SettingsService } from '@core/settings/settings.service';
import { IconComponent } from '@shared/icon/icon.component';
import { shortDate } from '@shared/utils/short-date';

// Reminders attached to one entity, plus the form to add another.
@Component({
  selector: 'mc-entity-reminder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, RouterLink],
  templateUrl: './entity-reminder.container.html',
  styleUrl: './entity-reminder.container.scss',
})
export class EntityReminderContainer {
  readonly entityKind = input.required<string>();
  readonly entityId = input.required<string>();
  readonly entityTitle = input<string>('');
  readonly editable = input<boolean>(true);

  private readonly service = inject(EntityReminderService);
  private readonly settings = inject(SettingsService);
  private readonly i18n = inject(I18nService);

  private readonly ref = computed(() => ({ kind: this.entityKind(), id: this.entityId() }));
  protected readonly items = computed(() => this.service.pendingFor(this.ref()));
  // why: moving to another entity must not carry a half-filled form along.
  protected readonly adding = linkedSignal<string, boolean>({
    source: this.entityId,
    computation: () => false,
  });

  protected t(key: TranslationKey, params?: Record<string, string>): string {
    return this.i18n.t(key, params);
  }

  protected when(item: EntityReminder): string {
    return shortDate(item.reminder.dueAt, 'when', new Date(), this.settings.timezone());
  }

  // why: tomorrow at 9 is a slot people keep more often than "in an hour", and
  //      it is always in the future whatever the current time.
  protected suggested(): string {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return `${d.toLocaleDateString('sv')}T09:00`;
  }

  protected async save(event: Event, value: string): Promise<void> {
    event.preventDefault();
    if (!value) return;
    const title = this.entityTitle() || this.t('entity.reminder.untitled');
    if (await this.service.add(this.ref(), title, value)) this.adding.set(false);
  }

  protected remove(item: EntityReminder): void {
    void this.service.remove(item);
  }
}
