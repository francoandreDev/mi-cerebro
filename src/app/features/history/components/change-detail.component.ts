import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';

import type { ChangedPath } from '@core/versioning/change-summary';

import type { ChangeDetail, ChangeItem } from '../services/change-reader.service';
import { restorableFiles } from '../utils/change-row';

export type RestoreNotice = 'restored' | 'same';

@Component({
  selector: 'mc-change-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
  templateUrl: './change-detail.component.html',
  styleUrl: './change-detail.component.css',
})
export class ChangeDetailComponent {
  protected readonly i18n = inject(I18nService);

  readonly title = input.required<string>();
  readonly when = input.required<string>();
  /** Null while it is being read. */
  readonly detail = input.required<ChangeDetail | null>();
  readonly restoring = input(false);
  readonly notice = input<RestoreNotice | null>(null);
  readonly restore = output<readonly ChangedPath[]>();
  readonly showAll = output<void>();

  protected readonly restorable = computed(() => this.detail()?.restorable ?? []);
  protected readonly restoreLabel = computed(() => {
    if (this.restoring()) return this.i18n.t('backup.history.restoring');
    const recover = this.restorable().every((f) => f.status === 'deleted');
    return this.i18n.t(recover ? 'backup.history.recover' : 'backup.history.restore');
  });
  protected readonly missing = computed(() => {
    const detail = this.detail();
    return detail ? detail.total - detail.items.length : 0;
  });
  /** One thing that carries the same name as the panel does not need it twice. */
  protected readonly headed = computed(() => {
    const items = this.detail()?.items ?? [];
    return items.length > 1 || (items.length === 1 && items[0]!.title !== this.title());
  });

  protected canRestore(item: ChangeItem): boolean {
    return restorableFiles([item]).length > 0;
  }

  protected emptyText(item: ChangeItem): string {
    const key: Record<ChangeItem['status'], TranslationKey> = {
      added: 'backup.history.newWithoutText',
      modified: 'backup.history.noText',
      deleted: 'backup.history.deleted',
    };
    return this.i18n.t(key[item.status]);
  }
}
