import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { EntityLockController } from '@core/locks/entity-lock.controller';
import { LockBannerComponent } from '@shared/lock-banner/lock-banner.component';

@Component({
  selector: 'mc-note-lock-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LockBannerComponent],
  template: `
    @if (lock().showForeign()) {
      <mc-lock-banner
        data-tutorial="notes-lock-banner"
        kind="foreign"
        [title]="t('notes.lock.foreign.title')"
        [message]="t('notes.lock.foreign.message')"
        [readonlyLabel]="t('notes.lock.foreign.readonly')"
        [takeoverLabel]="t('notes.lock.foreign.takeover')"
        (readonly)="lock().acceptReadonly()"
        (takeover)="lock().takeover()"
      />
    } @else if (lock().showEvicted()) {
      <mc-lock-banner
        data-tutorial="notes-lock-banner"
        kind="evicted"
        [title]="t('notes.lock.evicted.title')"
        [message]="t('notes.lock.evicted.message')"
        [dismissLabel]="t('notes.lock.evicted.dismiss')"
        (dismiss)="lock().dismissEvicted()"
      />
    }
  `,
  styles: `
    :host {
      display: block;
    }
    :host:empty {
      display: none;
    }
  `,
})
export class NoteLockBannerContainer {
  readonly lock = input.required<EntityLockController>();
  private readonly i18n = inject(I18nService);

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }
}
