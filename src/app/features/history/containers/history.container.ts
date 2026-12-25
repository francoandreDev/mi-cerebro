import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { BackupHeaderComponent } from '@shared/ui/backup-header.component';

import { HistoryListContainer } from './history-list.container';
import { HistoryYearContainer } from './history-year.container';

/** `?zoom=` opens the views of the whole year; without it, the everyday list. */
@Component({
  selector: 'mc-history',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BackupHeaderComponent, HistoryListContainer, HistoryYearContainer],
  template: `
    <div class="mc-page" [class.year]="year()">
      <mc-backup-header />
      @if (year()) {
        <mc-history-year (closed)="closeYear()" />
      } @else {
        <mc-history-list />
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }
    .mc-page {
      height: 100%;
    }
    @media (max-width: 860px) {
      :host,
      .mc-page:not(.year) {
        height: auto;
        min-height: 100%;
      }
    }
  `,
})
export class HistoryContainer {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  protected readonly year = computed(() => this.params().has('zoom'));

  protected closeYear(): void {
    void this.router.navigate(['/history']);
  }
}
