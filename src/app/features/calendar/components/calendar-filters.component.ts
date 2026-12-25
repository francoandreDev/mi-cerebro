import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import {
  ALL_CALENDAR_KINDS,
  type CalendarEvent,
  type CalendarEventKind,
  type CalendarFilters,
} from '@core/calendar/calendar-event.types';
import { DEVICE_TIMEZONE } from '@core/dashboard/local-day';
import { I18nService } from '@core/i18n/i18n.service';
import type { Tag } from '@core/tags/tag.types';
import { FilterPanelComponent } from '@shared/ui/filter-panel.component';
import { shortDate } from '@shared/utils/short-date';

import { EventDotComponent } from './event-dot.component';

const MAX_RESULTS = 6;

@Component({
  selector: 'mc-calendar-filters',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EventDotComponent, FilterPanelComponent],
  template: `
    <mc-filter-panel
      [searchPlaceholder]="i18n.t('calendar.search.placeholder')"
      [query]="filters().query"
      [tags]="tags()"
      [activeTagIds]="filters().tagIds"
      [active]="active()"
      (queryChange)="patch({ query: $event })"
      (tagToggled)="toggleTag($event)"
      (cleared)="cleared.emit()"
    >
      <label filterOption class="goto">
        {{ i18n.t('calendar.toolbar.goto') }}
        <input #day type="date" (change)="day.value && pickDay.emit(day.value)" />
      </label>
      <div class="kinds" role="group" [attr.aria-label]="i18n.t('today.calendar.kinds')">
        @for (kind of kinds; track kind) {
          <button
            type="button"
            [attr.aria-pressed]="filters().kinds.has(kind)"
            (click)="toggleKind(kind)"
          >
            <mc-event-dot [event]="{ kind, overdue: false }" />
            {{ i18n.t(labels[kind]) }}
          </button>
        }
      </div>
      @if (filters().query.trim()) {
        <ul>
          @for (result of results(); track result.event.id) {
            <li>
              <button type="button" class="result" (click)="pickDay.emit(result.event.date)">
                <mc-event-dot [event]="{ kind: result.event.kind, overdue: false }" />
                <span class="mc-ellipsis">
                  {{ result.event.title || i18n.t('calendar.day.untitled') }}
                </span>
                <span class="when">{{ result.when }}</span>
              </button>
            </li>
          } @empty {
            <li class="none">{{ i18n.t('calendar.search.empty') }}</li>
          }
        </ul>
      }
    </mc-filter-panel>
  `,
  styles: `
    :host {
      display: block;
    }
    .goto {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--mc-fg-muted);
      font-size: 14px;
    }
    input {
      min-height: 40px;
      padding: 0 10px;
    }
    .kinds {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .kinds button {
      display: flex;
      align-items: center;
      gap: 6px;
      min-height: 32px;
      padding: 0 12px;
      border: 1px solid var(--mc-border-default);
      border-radius: 999px;
      color: var(--mc-fg-muted);
      font-size: 13px;
    }
    .kinds button:not([aria-pressed='true']) {
      border-style: dashed;
      text-decoration: line-through;
    }
    .kinds button[aria-pressed='true'] {
      background: var(--mc-bg-selected);
      color: var(--mc-fg-primary);
    }
    .result {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      min-height: 36px;
      font-size: 14px;
      text-align: left;
    }
    .result:hover {
      background: var(--mc-bg-hover);
    }
    .when,
    .none {
      color: var(--mc-fg-muted);
      font-size: 13px;
    }
  `,
})
export class CalendarFiltersComponent {
  readonly filters = input.required<CalendarFilters>();
  readonly tags = input.required<readonly Tag[]>();
  readonly active = input.required<boolean>();
  /** Everything the filters let through, of any date. */
  readonly matches = input.required<readonly CalendarEvent[]>();
  readonly filtersChange = output<CalendarFilters>();
  readonly cleared = output<void>();
  readonly pickDay = output<string>();

  protected readonly i18n = inject(I18nService);
  protected readonly kinds = ALL_CALENDAR_KINDS;
  protected readonly labels = {
    task: 'calendar.kind.task',
    goal: 'calendar.kind.goal',
    reminder: 'calendar.kind.reminder',
    note: 'calendar.kind.note',
  } as const;

  protected readonly results = computed(() =>
    this.matches()
      .slice(0, MAX_RESULTS)
      .map((event) => ({
        event,
        when: shortDate(event.date, 'day', new Date(), DEVICE_TIMEZONE),
      })),
  );

  protected patch(change: Partial<CalendarFilters>): void {
    this.filtersChange.emit({ ...this.filters(), ...change });
  }

  protected toggleKind(kind: CalendarEventKind): void {
    this.patch({ kinds: toggled(this.filters().kinds, kind) });
  }

  protected toggleTag(id: string): void {
    this.patch({ tagIds: toggled(this.filters().tagIds, id) });
  }
}

const toggled = <T>(set: ReadonlySet<T>, value: T): ReadonlySet<T> => {
  const next = new Set(set);
  if (!next.delete(value)) next.add(value);
  return next;
};
