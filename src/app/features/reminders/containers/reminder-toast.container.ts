import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

import { ReminderSchedulerService } from '@core/reminders/reminder-scheduler.service';
import { SettingsService } from '@core/settings/settings.service';
import { routePageId } from '@core/shortcuts/route-page-id';
import { ReminderNoticeContainer } from '@shared/ui/reminder-notice.container';

import { launchPaloma } from '../utils/paloma-flight';

@Component({
  selector: 'mc-reminder-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReminderNoticeContainer],
  host: { '[class.on-today]': 'page() === "dashboard"' },
  template: `
    @if (scheduler.active() && page() !== 'reminders') {
      <div class="toast"><mc-reminder-notice /></div>
    }
  `,
  styles: `
    /* why: its own row above the page, so it can wait for an answer without covering
       controls. On phones Hoy draws it itself, under its title. */
    .toast {
      margin: 12px 24px 0;
      border: 1px solid var(--mc-border-default);
      border-radius: 10px;
    }
    @media (max-width: 640px) {
      .toast {
        margin: 12px 12px 0;
      }
      :host(.on-today) {
        display: none;
      }
    }
  `,
})
export class ReminderToastContainer {
  protected readonly scheduler = inject(ReminderSchedulerService);
  private readonly router = inject(Router);
  private readonly settings = inject(SettingsService);
  private lastLaunchedKey: string | null = null;

  // why: /reminders already opens with the reminder that is waiting.
  protected readonly page = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map(() => routePageId(this.router.url)),
    ),
    { initialValue: routePageId(this.router.url) },
  );

  constructor() {
    // why: the messenger paloma must fly even when the user is not on
    //      /reminders — the cage may not be in the DOM at all. This toast
    //      container is always mounted (consumes scheduler.active), so the
    //      flight effect lives here. The flight module handles the cage-
    //      missing case by flying in from the right edge of the viewport.
    effect(() => {
      const fired = this.scheduler.active();
      if (!fired) return;
      const key = `${fired.id}:${fired.nextPingAt}`;
      if (key === this.lastLaunchedKey) return;
      this.lastLaunchedKey = key;
      queueMicrotask(() => {
        if (this.dovesFlyHere()) launchPaloma(fired);
      });
    });
  }

  private dovesFlyHere(): boolean {
    const doves = this.settings.state().reminders.doves ?? 'reminders';
    return (
      doves === 'always' || (doves === 'reminders' && routePageId(this.router.url) === 'reminders')
    );
  }
}
