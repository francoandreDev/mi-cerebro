import { Injectable, signal } from '@angular/core';

// why: the page's player card and the bottom bar show the same controls. The page
//      tells the shell when its card is on screen, so only one of them is visible.
@Injectable({ providedIn: 'root' })
export class NowPlayingViewService {
  private readonly inViewSignal = signal(false);
  readonly inView = this.inViewSignal.asReadonly();

  private readonly openRequestsSignal = signal(0);
  /** Grows by one each time somebody asks to see the full player. */
  readonly openRequests = this.openRequestsSignal.asReadonly();

  setInView(value: boolean): void {
    this.inViewSignal.set(value);
  }

  requestOpen(): void {
    this.openRequestsSignal.update((n) => n + 1);
  }
}
