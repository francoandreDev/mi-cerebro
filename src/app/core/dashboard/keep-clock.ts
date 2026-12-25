import { DestroyRef, inject } from '@angular/core';

import { DashboardService } from './dashboard.service';

const TICK_MS = 30_000;

/** Keeps `DashboardService.now` moving while the calling page is open. */
export function keepClock(): void {
  const dashboard = inject(DashboardService);
  dashboard.tick();
  const timer = setInterval(() => dashboard.tick(), TICK_MS);
  inject(DestroyRef).onDestroy(() => clearInterval(timer));
}
