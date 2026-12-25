import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TrashKind } from '@core/trash/trash.types';
import { entityKindIcon } from '@shared/entity-cards/entity-kind-icon';
import { IconComponent } from '@shared/icon/icon.component';

import { computeTrashCountdown } from '../utils/trash-countdown.utils';

@Component({
  selector: 'mc-trash-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
  imports: [IconComponent],
  template: `
    <mc-icon class="kind" [name]="icon()" aria-hidden="true" />
    <div class="text">
      <p class="name mc-ellipsis">{{ title() }}</p>
      <p class="sub mc-ellipsis">{{ summary() }}</p>
    </div>
    <span class="left" [class.urgent]="countdown().urgent">{{ leftLabel() }}</span>
    <div class="ops">
      <button
        type="button"
        class="mc-btn"
        data-tutorial="trash-row-view"
        [attr.aria-label]="i18n.t('backup.trash.viewAria', { title: title() })"
        (click)="view.emit()"
      >
        {{ i18n.t('trash.view') }}
      </button>
      <button
        type="button"
        class="mc-btn mc-btn--primary"
        data-tutorial="trash-row-restore"
        [attr.aria-label]="i18n.t('backup.trash.restoreAria', { title: title() })"
        (click)="restore.emit()"
      >
        {{ i18n.t('trash.restore') }}
      </button>
      <button
        type="button"
        class="mc-btn mc-btn--quiet mc-btn--icon delete"
        data-tutorial="trash-row-purge"
        [attr.aria-label]="i18n.t('backup.trash.purgeAria', { title: title() })"
        (click)="purge.emit()"
      >
        <mc-icon name="trash" />
      </button>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 16px 4px;
      border-bottom: 1px solid var(--mc-border-default);
    }
    .kind {
      flex: none;
      color: var(--mc-fg-muted);
      font-size: 20px;
    }
    .text {
      flex: 1;
      min-width: 0;
    }
    .name {
      font-size: 16px;
      font-weight: 600;
    }
    .sub,
    .left {
      color: var(--mc-fg-muted);
      font-size: 14px;
    }
    .left {
      flex: none;
    }
    .left.urgent {
      color: var(--mc-warning-text);
    }
    .ops {
      display: flex;
      flex: none;
      gap: 16px;
    }
    .ops .delete {
      color: var(--mc-danger-text);
    }
    @media (max-width: 640px) {
      :host {
        flex-wrap: wrap;
        gap: 10px 12px;
      }
      .text {
        flex-basis: calc(100% - 40px);
      }
      .left {
        flex: 1 0 100%;
        margin-top: -8px;
        padding-left: 32px;
      }
      .ops {
        gap: 8px;
        padding-left: 32px;
      }
    }
  `,
})
export class TrashRowComponent {
  protected readonly i18n = inject(I18nService);

  readonly kind = input.required<TrashKind>();
  readonly title = input.required<string>();
  readonly summary = input.required<string>();
  readonly deletedAt = input.required<string>();
  readonly view = output<void>();
  readonly restore = output<void>();
  readonly purge = output<void>();

  protected readonly icon = computed(() => entityKindIcon(this.kind()));
  protected readonly countdown = computed(() => computeTrashCountdown(this.deletedAt()));
  protected readonly leftLabel = computed(() => {
    const n = this.countdown().daysLeft;
    if (n === 0) return this.i18n.t('backup.trash.left.today');
    return this.i18n.t(n === 1 ? 'backup.trash.left.one' : 'backup.trash.left.many', { n });
  });
}
