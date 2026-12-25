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

import type { DashboardGoalItem } from '@core/dashboard/dashboard.types';
import { I18nService } from '@core/i18n/i18n.service';
import { ProgressBarComponent } from '@shared/ui/progress-bar.component';

const VISIBLE = 3;

@Component({
  selector: 'mc-active-goals',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ProgressBarComponent, RouterLink],
  template: `
    <h2 class="mc-section-title">
      <a routerLink="/goals">{{ i18n.t('today.goals.title') }}</a>
    </h2>
    @if (rows().length === 0) {
      <p class="empty">{{ i18n.t('today.goals.empty') }}</p>
    } @else {
      <ul>
        @for (row of rows(); track row.goal.id) {
          <li>
            <div class="head">
              <button type="button" class="title mc-ellipsis" (click)="open.emit(row.goal)">
                {{ row.title }}
              </button>
              <span class="percent">{{ row.percent }} %</span>
            </div>
            <mc-progress-bar
              [value]="row.goal.progress"
              [label]="i18n.t('today.goals.progress', { title: row.title })"
            />
            <span class="next">{{ row.next }}</span>
          </li>
        }
      </ul>
      @if (hidden() > 0) {
        <button type="button" class="more" (click)="expanded.set(!expanded())">
          {{ expanded() ? i18n.t('today.less') : i18n.t('today.more', { n: hidden() }) }}
        </button>
      }
    }
  `,
  styleUrl: './section-heading.css',
  styles: `
    :host,
    ul {
      gap: 14px;
    }
    .empty {
      padding: 0;
    }
    li {
      display: flex;
      flex-direction: column;
      gap: 5px;
      min-width: 0;
    }
    .head {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .title {
      flex: 1;
      min-height: 0;
      color: inherit;
      font-size: 15px;
      line-height: 1.45;
      text-align: left;
      cursor: pointer;
    }
    .title:hover {
      text-decoration: underline;
    }
    .percent,
    .next {
      color: var(--mc-fg-muted);
      font-size: 13px;
      line-height: 1.45;
    }
    @media (max-width: 640px) {
      :host {
        gap: 8px;
      }
      .percent {
        display: none;
      }
    }
  `,
})
export class ActiveGoalsComponent {
  readonly goals = input.required<readonly DashboardGoalItem[]>();
  readonly open = output<DashboardGoalItem>();

  protected readonly i18n = inject(I18nService);
  protected readonly expanded = signal(false);
  protected readonly hidden = computed(() => Math.max(0, this.goals().length - VISIBLE));
  protected readonly rows = computed(() => {
    const shown = this.expanded() ? this.goals() : this.goals().slice(0, VISIBLE);
    return shown.map((goal) => ({
      goal,
      title: goal.title || this.i18n.t('today.untitled'),
      percent: Math.round(goal.progress),
      next: this.nextLine(goal),
    }));
  });

  private nextLine(goal: DashboardGoalItem): string {
    let line = this.i18n.t(goal.hasSteps ? 'today.goals.allSteps' : 'today.goals.noSteps');
    if (goal.nextStep !== null) line = this.i18n.t('today.goals.next', { step: goal.nextStep });
    return goal.dormant ? `${line} · ${this.i18n.t('today.goals.dormant')}` : line;
  }
}
