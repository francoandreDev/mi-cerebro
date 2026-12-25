import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import type { CalendarEventKind } from '@core/calendar/calendar-event.types';
import { I18nService } from '@core/i18n/i18n.service';
import { IconComponent } from '@shared/icon/icon.component';
import { CheckButtonComponent } from '@shared/ui/check-button.component';

import { weekdayAndDay } from '../utils/calendar-dates';
import type { DayEvent } from '../utils/day-events';
import { startTaskDrag } from './task-drag';

@Component({
  selector: 'mc-calendar-day-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CheckButtonComponent, IconComponent],
  templateUrl: './day-panel.component.html',
  styleUrl: './day-panel.component.css',
})
export class CalendarDayPanelComponent {
  readonly day = input.required<string>();
  readonly events = input.required<readonly DayEvent[]>();
  readonly adding = input(false);
  readonly open = output<DayEvent>();
  readonly doneChange = output<{ readonly event: DayEvent; readonly done: boolean }>();
  readonly add = output<void>();
  readonly openWeek = output<void>();

  protected readonly i18n = inject(I18nService);
  protected readonly startDrag = startTaskDrag;
  protected readonly heading = computed(() => weekdayAndDay(this.day()));
  protected readonly dayNumber = computed(() => Number(this.day().slice(8)));
  protected readonly tasks = computed(() => this.ofKind('task'));
  protected readonly reminders = computed(() =>
    [...this.ofKind('reminder')].sort((a, b) => (a.time ?? '').localeCompare(b.time ?? '')),
  );
  protected readonly others = computed(() =>
    [
      { title: this.i18n.t('calendar.kind.goal'), icon: 'target' as const, kind: 'goal' as const },
      { title: this.i18n.t('calendar.kind.note'), icon: 'note' as const, kind: 'note' as const },
    ]
      .map((group) => ({ ...group, events: this.ofKind(group.kind) }))
      .filter((group) => group.events.length > 0),
  );

  protected checkLabel(event: DayEvent): string {
    const title = this.titleOf(event);
    return this.i18n.t(event.done ? 'today.tasks.uncheck' : 'today.tasks.check', { title });
  }

  protected titleOf(event: DayEvent): string {
    return event.title || this.i18n.t('calendar.day.untitled');
  }

  private ofKind(kind: CalendarEventKind): readonly DayEvent[] {
    return this.events().filter((e) => e.kind === kind);
  }
}
