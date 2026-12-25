import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import { MC_INTERNAL_DND_TYPE, hasInternalDnd } from '@shared/utils/dnd';

import { WEEKDAY_SHORT_ES, buildMonthWeeks } from '../utils/calendar-dates';
import type { DayEvent } from '../utils/day-events';
import { EventDotComponent } from './event-dot.component';
import { startTaskDrag } from './task-drag';

const MAX_LINES = 4;
const ARROWS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

export interface TaskRescheduled {
  readonly taskId: string;
  readonly fromIso: string;
  readonly toIso: string;
}

@Component({
  selector: 'mc-calendar-month-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EventDotComponent],
  templateUrl: './month-grid.component.html',
  styleUrl: './month-grid.component.css',
})
export class CalendarMonthGridComponent {
  readonly year = input.required<number>();
  readonly month = input.required<number>();
  readonly today = input.required<string>();
  readonly selected = input<string | null>(null);
  readonly eventsByDay = input.required<ReadonlyMap<string, readonly DayEvent[]>>();
  readonly pick = output<string>();
  readonly taskRescheduled = output<TaskRescheduled>();

  protected readonly i18n = inject(I18nService);
  protected readonly weekdays = WEEKDAY_SHORT_ES;
  protected readonly dropDay = signal<string | null>(null);
  protected readonly startDrag = startTaskDrag;

  protected readonly cells = computed(() =>
    buildMonthWeeks(this.year(), this.month()).map((cell) => {
      const events = this.eventsByDay().get(cell.iso) ?? [];
      // why: "+1 más" takes the same line the hidden event would.
      const visible = events.length > MAX_LINES ? events.slice(0, MAX_LINES - 1) : events;
      return { ...cell, visible, hidden: events.length - visible.length };
    }),
  );

  protected onArrow(event: KeyboardEvent, index: number): void {
    const step = ARROWS[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const grid = (event.currentTarget as HTMLElement).closest('.grid');
    grid
      ?.querySelectorAll<HTMLElement>('.day')
      .item(index + step)
      ?.focus();
  }

  protected onDragOver(event: DragEvent, iso: string): void {
    if (!hasInternalDnd(event)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    this.dropDay.set(iso);
  }

  // why: dragleave also fires when the pointer crosses onto a child of the cell; without
  //      the containment check the highlight flickers while still over the same day.
  protected onDragLeave(event: DragEvent, iso: string): void {
    const cell = event.currentTarget as HTMLElement;
    if (event.relatedTarget && cell.contains(event.relatedTarget as Node)) return;
    if (this.dropDay() === iso) this.dropDay.set(null);
  }

  protected onDrop(event: DragEvent, toIso: string): void {
    if (!hasInternalDnd(event)) return;
    event.preventDefault();
    this.dropDay.set(null);
    const [taskId, fromIso] = event.dataTransfer?.getData(MC_INTERNAL_DND_TYPE).split('::') ?? [];
    if (!taskId || !fromIso || fromIso === toIso) return;
    this.taskRescheduled.emit({ taskId, fromIso, toIso });
  }
}
