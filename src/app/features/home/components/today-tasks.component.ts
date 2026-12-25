import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import type { DashboardTaskItem } from '@core/dashboard/dashboard.types';
import { I18nService } from '@core/i18n/i18n.service';
import type { Tag } from '@core/tags/tag.types';
import { McShortDatePipe } from '@shared/pipes/mc-date.pipe';
import { TagChipComponent } from '@shared/tags/tag-chip.component';
import { CheckButtonComponent } from '@shared/ui/check-button.component';

const VISIBLE = 8;

@Component({
  selector: 'mc-today-tasks',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CheckButtonComponent, McShortDatePipe, RouterLink, TagChipComponent],
  templateUrl: './today-tasks.component.html',
  styleUrls: ['./section-heading.css', './today-tasks.component.css'],
})
export class TodayTasksComponent {
  readonly tasks = input.required<readonly DashboardTaskItem[]>();
  readonly availableTags = input.required<readonly Tag[]>();
  /** Changes with the clock, so "Vencida hace 2 días" is redrawn after midnight. */
  readonly now = input.required<Date>();
  readonly open = output<DashboardTaskItem>();
  readonly doneChange = output<{ readonly task: DashboardTaskItem; readonly done: boolean }>();

  protected readonly i18n = inject(I18nService);
  protected readonly expanded = signal(false);

  protected readonly pending = computed(() => this.tasks().filter((t) => !t.done).length);
  protected readonly hidden = computed(() => Math.max(0, this.tasks().length - VISIBLE));
  protected readonly rows = computed(() => {
    const byId = new Map(this.availableTags().map((tag) => [tag.id, tag] as const));
    const shown = this.expanded() ? this.tasks() : this.tasks().slice(0, VISIBLE);
    return shown.map((task) => {
      const title = task.title || this.i18n.t('today.untitled');
      return {
        task,
        title,
        tags: task.tags.flatMap((id) => byId.get(id) ?? []).slice(0, 2),
        checkLabel: this.i18n.t(task.done ? 'today.tasks.uncheck' : 'today.tasks.check', { title }),
      };
    });
  });
}
