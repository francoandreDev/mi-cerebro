import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import type { ReminderSummary } from '../models/reminder.types';

const VETERAN_CYCLES = 5;
const ELDER_CYCLES = 20;

// why: the ring tells a repeating reminder apart (one color per unit) and the feathers
//      thicken with every completed cycle. Decorative — the row says it in words.
@Component({
  selector: 'mc-paloma-bird',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[attr.data-ring]': 'reminder().recurrence?.unit' },
  template: `
    <svg width="40" height="32" viewBox="0 0 40 32">
      <path class="body" d="M4 20q6-10 16-8 2-7 8-7 5 0 6 5l5 2-5 1q0 13-14 14-10 0-16-7z" />
      <path class="wing" d="M12 19q6-4 11 0-4 6-11 0z" />
      @if (tier() >= 1) {
        <path class="feather" d="M13 22.5q5 2 9-1.5M14.5 24.5q4 1 6.5-1" />
      }
      @if (tier() === 2) {
        <path class="feather" d="M7 21q2 3 5 4M26 14q2 1 4 .5" />
      }
      @if (reminder().paused) {
        <path class="shut" d="M27.6 9h2.8" />
      } @else {
        <circle class="eye" cx="29" cy="9" r="1.2" />
      }
      @if (reminder().recurrence) {
        <path class="ring" d="M17.5 28.5h5" />
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
      --ring: var(--mc-state-info);
    }
    :host([data-ring='day']) {
      --ring: var(--mc-state-danger);
    }
    :host([data-ring='week']) {
      --ring: var(--mc-state-warning);
    }
    :host([data-ring='month']) {
      --ring: var(--mc-state-success);
    }
    .body {
      fill: var(--mc-garden-petal-default);
    }
    .wing {
      fill: color-mix(in srgb, var(--mc-garden-petal-default) 80%, var(--mc-garden-soil-fertile));
    }
    .eye {
      fill: var(--mc-garden-night-bg);
    }
    .shut,
    .feather,
    .ring {
      fill: none;
      stroke-linecap: round;
    }
    .shut {
      stroke: var(--mc-garden-night-bg);
      stroke-width: 1.2;
    }
    .feather {
      stroke: color-mix(in srgb, var(--mc-garden-petal-default) 60%, var(--mc-garden-soil-fertile));
    }
    .ring {
      stroke: var(--ring);
      stroke-width: 2.5;
    }
  `,
})
export class PalomaBirdComponent {
  readonly reminder = input.required<ReminderSummary>();

  protected readonly tier = computed<0 | 1 | 2>(() => {
    const cycles = this.reminder().recurrence?.cyclesCompleted ?? 0;
    if (cycles >= ELDER_CYCLES) return 2;
    return cycles >= VETERAN_CYCLES ? 1 : 0;
  });
}
