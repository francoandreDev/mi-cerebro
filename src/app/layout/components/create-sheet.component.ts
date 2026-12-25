import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { EntityKind } from '@core/search/search.types';
import { IconComponent } from '@shared/icon/icon.component';
import type { IconName } from '@shared/icon/icons.data';

@Component({
  selector: 'mc-create-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="mc-create-title">
      <h2 id="mc-create-title">{{ i18n.t('shell.create.title') }}</h2>
      <button type="button" class="row capture" (click)="capture.emit()">
        <mc-icon name="sparkle" />
        {{ i18n.t('quickCapture.title') }}
      </button>
      @for (option of options(); track option.kind) {
        <button type="button" class="row" (click)="create.emit(option.kind)">
          <mc-icon [name]="option.icon" />
          {{ i18n.t(option.label) }}
        </button>
      }
    </div>
  `,
  styles: `
    .sheet {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 4px;
      max-height: 70dvh;
      padding: 16px 12px;
      overflow-y: auto;
      border-top: 1px solid var(--mc-border-default);
      border-radius: 14px 14px 0 0;
      background: var(--mc-bg-surface);
      box-shadow: var(--mc-shadow-lg);
    }
    h2 {
      grid-column: 1 / -1;
      padding: 0 12px 8px;
      font-size: 15px;
      font-weight: 600;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 46px;
      padding: 0 12px;
      border-radius: var(--mc-radius-md);
      color: var(--mc-fg-primary);
      font-size: 15px;
      text-align: left;
    }
    .row:hover {
      background: var(--mc-bg-hover);
    }
    .row mc-icon {
      color: var(--mc-fg-muted);
      font-size: 18px;
    }
    .capture {
      grid-column: 1 / -1;
      border: 1px solid var(--mc-border-default);
      background: var(--mc-bg-elevated);
    }
  `,
})
export class CreateSheetComponent {
  readonly options = input.required<
    readonly {
      readonly kind: EntityKind;
      readonly icon: IconName;
      readonly label: TranslationKey;
    }[]
  >();
  readonly create = output<EntityKind>();
  readonly capture = output<void>();

  protected readonly i18n = inject(I18nService);
}
