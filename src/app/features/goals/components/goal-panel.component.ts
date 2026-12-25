import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { AutofocusDirective } from '@shared/forms/autofocus.directive';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';
import { ProgressBarComponent } from '@shared/ui/progress-bar.component';

import { GOAL_PRIORITIES, type Goal, type GoalPriority } from '../models/goal.types';
import type { GoalView } from '../models/goal-view';
import { GoalStepsComponent, type StepsEdit } from './goal-steps.component';

export type GoalEdit = (goal: Goal) => Goal;

// The picked goal, next to the sky or the list: its steps, and the quick edits that
// don't need the full page.
@Component({
  selector: 'mc-goal-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AutofocusDirective, GoalStepsComponent, MenuButtonComponent, ProgressBarComponent],
  templateUrl: './goal-panel.component.html',
  styleUrl: './goal-panel.component.css',
  host: { class: 'mc-panel' },
})
export class GoalPanelComponent {
  readonly view = input.required<GoalView>();
  readonly today = input.required<string>();
  readonly edit = output<GoalEdit>();
  readonly opened = output<void>();
  readonly removed = output<void>();

  private readonly i18n = inject(I18nService);
  private readonly goalId = computed(() => this.view().goal.id);
  // why: picking another goal must not carry a half-made edit along.
  protected readonly editing = linkedSignal<string, 'title' | 'deadline' | null>({
    source: this.goalId,
    computation: () => null,
  });

  protected readonly status = computed(() => {
    const { goal, left } = this.view();
    if (goal.completed) return this.t('goals.wall.completedBadge');
    return this.i18n.t('goals.panel.status', {
      left: left || this.t('goals.deadline.none'),
      priority: this.t(`goals.priority.${goal.priority}`).toLowerCase(),
    });
  });

  protected readonly actions = computed<readonly MenuOption[]>(() => {
    const { goal } = this.view();
    return [
      { key: 'title', label: this.t('goals.panel.rename'), icon: 'pencil-simple' },
      { key: 'deadline', label: this.t('goals.panel.deadline'), icon: 'calendar-blank' },
      ...(goal.deadline
        ? [{ key: 'noDeadline', label: this.t('goals.deadline.remove'), icon: 'x' as const }]
        : []),
      ...GOAL_PRIORITIES.map((p, i) => ({
        key: p,
        label: this.i18n.t('goals.panel.priority', {
          priority: this.t(`goals.priority.${p}`).toLowerCase(),
        }),
        checked: goal.priority === p,
        separator: i === 0,
      })),
      {
        key: 'completed',
        label: this.t('goals.panel.completed'),
        checked: goal.completed,
        separator: true,
      },
      { key: 'remove', label: this.t('goals.delete'), icon: 'trash', danger: true },
    ];
  });

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected onAction(key: string): void {
    const completed = !this.view().goal.completed;
    if (key === 'title' || key === 'deadline') this.editing.set(key);
    else if (key === 'remove') this.removed.emit();
    else if (key === 'completed') this.edit.emit((g) => ({ ...g, completed }));
    else if (key === 'noDeadline') {
      this.edit.emit(({ deadlineTime: _time, ...g }) => ({ ...g, deadline: null }) as Goal);
    } else this.edit.emit((g) => ({ ...g, priority: key as GoalPriority }));
  }

  protected saveTitle(raw: string): void {
    if (this.editing() !== 'title') return;
    this.editing.set(null);
    const title = raw.trim();
    if (title && title !== this.view().goal.title) this.edit.emit((g) => ({ ...g, title }));
  }

  protected saveDeadline(event: Event, deadline: string): void {
    event.preventDefault();
    if (deadline < this.today()) return;
    this.editing.set(null);
    this.edit.emit((g) => ({ ...g, deadline }));
  }

  protected onSteps(change: StepsEdit): void {
    this.edit.emit((g) => ({ ...g, steps: change(g.steps) }));
  }
}
