import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { ProgressBarComponent } from '@shared/ui/progress-bar.component';

import type { GoalView } from '../models/goal-view';

@Component({
  selector: 'mc-goal-cards',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ProgressBarComponent],
  template: `
    @for (view of goals(); track view.goal.id) {
      <li [attr.data-goal-id]="view.goal.id">
        <button
          type="button"
          class="card"
          [class.focused]="focusedId() === view.goal.id"
          [class.selected]="selectedId() === view.goal.id"
          [attr.data-tone]="view.tone"
          [attr.aria-current]="selectedId() === view.goal.id ? 'true' : null"
          (click)="chosen.emit(view.goal.id)"
        >
          <span class="head">
            <span class="title mc-ellipsis" [title]="view.title">{{ view.title }}</span>
            <span class="left">{{ view.leftShort }}</span>
          </span>
          <mc-progress-bar [value]="view.percent" [label]="t('goals.progress.label')" />
          <span class="next mc-ellipsis">
            @if (view.goal.completed) {
              {{ view.goal.stepsTotal > 0 ? t('goals.wall.allDone') : t('goals.completed.label') }}
            } @else if (view.next; as next) {
              {{ t('goals.wall.next', { step: next.title || t('goals.steps.placeholder') }) }}
            } @else if (view.goal.stepsTotal > 0) {
              {{ t('goals.wall.stepsDoneHint') }}
            } @else {
              {{ t('goals.wall.next', { step: t('goals.wall.firstStep') }) }}
            }
          </span>
        </button>
      </li>
    }
  `,
  styles: `
    :host {
      --mc-progress-color: color-mix(in srgb, var(--mc-state-info) 55%, var(--mc-fg-primary));

      display: flex;
      flex-direction: column;
      gap: 18px;
      min-width: 0;
    }
    li {
      list-style: none;
    }
    .card {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 8px;
      width: 100%;
      padding: 14px;
      border: 1px solid var(--mc-border-default);
      border-radius: 12px;
      background: var(--mc-bg-surface);
      text-align: left;
    }
    .card:hover {
      border-color: var(--mc-border-strong);
    }
    .card.selected {
      background: var(--mc-bg-elevated);
      border-color: var(--mc-border-strong);
    }
    .card.focused {
      outline: 2px solid var(--mc-accent-primary);
      outline-offset: 1px;
    }
    .head {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .title {
      flex: 1;
      color: var(--mc-fg-primary);
      font-size: 15px;
      font-weight: 600;
    }
    .left,
    .next {
      color: var(--mc-fg-muted);
      font-size: 13px;
      line-height: 1.45;
    }
    [data-tone='overdue'] .left {
      color: var(--mc-danger-text);
    }
    [data-tone='completed'] .title {
      color: var(--mc-fg-muted);
      text-decoration: line-through;
    }
  `,
  host: { role: 'list' },
})
export class GoalCardsComponent {
  readonly goals = input.required<readonly GoalView[]>();
  readonly selectedId = input<string | null>(null);
  readonly focusedId = input<string | null>(null);
  readonly chosen = output<string>();

  private readonly i18n = inject(I18nService);

  protected t(key: TranslationKey, params?: Record<string, string>): string {
    return this.i18n.t(key, params);
  }
}
