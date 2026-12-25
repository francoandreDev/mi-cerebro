import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import { SettingsService } from '@core/settings/settings.service';
import { AutocommitService } from '@core/versioning/autocommit.service';
import { shortDate } from '@shared/utils/short-date';

const TICK_MS = 30_000;

/** Text for the automatic snapshots, shown by the Respaldo entry and the help menu. */
@Injectable({ providedIn: 'root' })
export class BackupStatusService {
  private readonly autocommit = inject(AutocommitService);
  private readonly settings = inject(SettingsService);
  private readonly i18n = inject(I18nService);
  private readonly now = signal(new Date());

  readonly saving = computed(() => this.autocommit.state() === 'committing');

  readonly label = computed(() => {
    if (this.saving()) return this.i18n.t('versioning.status.committing');
    const last = this.autocommit.lastCommitAt();
    if (!last) return this.i18n.t('versioning.status.none');
    // why: a snapshot can land between ticks; the clock never runs behind it.
    const now = this.now() > last ? this.now() : last;
    return this.i18n.t('versioning.status.lastCommit', {
      when: shortDate(last, 'ago', now, this.settings.timezone()),
    });
  });

  constructor() {
    const handle = setInterval(() => this.now.set(new Date()), TICK_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(handle));
  }
}
