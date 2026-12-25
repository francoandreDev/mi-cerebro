import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import type { DayEvent } from '../utils/day-events';

@Component({
  selector: 'mc-event-dot',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[attr.data-kind]': 'event().kind',
    '[class.overdue]': 'event().overdue',
  },
  template: '',
  styles: `
    :host {
      display: inline-block;
      flex: none;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--mc-accent-text);
    }
    :host([data-kind='reminder']) {
      background: var(--mc-warning-text);
    }
    :host([data-kind='goal']) {
      background: var(--mc-success-text);
    }
    :host([data-kind='note']) {
      background: var(--mc-state-info);
    }
    :host(.overdue) {
      background: var(--mc-danger-text);
    }
  `,
})
export class EventDotComponent {
  readonly event = input.required<Pick<DayEvent, 'kind' | 'overdue'>>();
}
