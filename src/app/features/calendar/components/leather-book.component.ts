import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import type { CalendarEvent, CalendarEventKind } from '@core/calendar/calendar-event.types';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { IconComponent } from '@shared/icon/icon.component';
import type { IconName } from '@shared/icon/icons.data';

import { buildWeekDays, formatDayMonth, todayIso, weekdayAndDay } from '../utils/calendar-dates';
import { EventDotComponent } from './event-dot.component';

interface BookDay {
  readonly iso: string;
  readonly day: number;
  readonly weekday: string;
  readonly isWeekend: boolean;
  readonly isToday: boolean;
  readonly kinds: readonly CalendarEventKind[];
}

interface KindGroup {
  readonly kind: CalendarEventKind;
  readonly events: readonly CalendarEvent[];
}

@Component({
  selector: 'mc-calendar-leather-book',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EventDotComponent, IconComponent],
  templateUrl: './leather-book.component.html',
  styleUrl: './leather-book.component.css',
})
export class CalendarLeatherBookComponent {
  readonly weekStart = input.required<string>();
  readonly selected = input<string | null>(null);
  readonly events = input<readonly CalendarEvent[]>([]);
  readonly pick = output<string>();
  readonly prevWeek = output<void>();
  readonly nextWeek = output<void>();
  readonly dismiss = output<void>();
  readonly openEvent = output<CalendarEvent>();
  readonly create = output<CalendarEventKind>();

  private readonly i18n = inject(I18nService);
  private readonly today = todayIso();

  private readonly eventsByDay = computed<ReadonlyMap<string, readonly CalendarEvent[]>>(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const e of this.events()) {
      const bucket = map.get(e.date) ?? [];
      bucket.push(e);
      map.set(e.date, bucket);
    }
    return map;
  });

  protected readonly days = computed<readonly BookDay[]>(() => {
    const byDay = this.eventsByDay();
    return buildWeekDays(this.weekStart()).map((d) => ({
      ...d,
      isToday: d.iso === this.today,
      kinds: [...new Set((byDay.get(d.iso) ?? []).map((e) => e.kind))],
    }));
  });

  protected readonly dayGroups = computed<readonly KindGroup[]>(() => {
    const day = this.selected();
    if (!day) return [];
    const inDay = this.events().filter((e) => e.date === day);
    const map = new Map<CalendarEventKind, CalendarEvent[]>();
    for (const e of inDay) {
      const bucket = map.get(e.kind) ?? [];
      bucket.push(e);
      map.set(e.kind, bucket);
    }
    const order: CalendarEventKind[] = ['task', 'goal', 'reminder', 'note'];
    return order.filter((k) => map.has(k)).map((k) => ({ kind: k, events: map.get(k) ?? [] }));
  });

  protected readonly weekHeading = computed<string>(() =>
    this.t('calendar.book.weekHeading').replace('{date}', formatDayMonth(this.weekStart())),
  );

  protected readonly dayHeading = computed<string>(() => {
    const day = this.selected();
    if (!day) return this.t('calendar.book.emptyDay');
    return weekdayAndDay(day);
  });

  protected readonly quills = [
    { kind: 'task', label: 'calendar.day.newTask' },
    { kind: 'goal', label: 'calendar.day.newGoal' },
    { kind: 'reminder', label: 'calendar.day.newReminder' },
    { kind: 'note', label: 'calendar.day.newNote' },
  ] as const;

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected kindIcon(kind: CalendarEventKind): IconName {
    if (kind === 'task') return 'check-square';
    if (kind === 'goal') return 'target';
    if (kind === 'note') return 'note';
    return 'bell';
  }
}
