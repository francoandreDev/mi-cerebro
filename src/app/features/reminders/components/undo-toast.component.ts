import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import { IconComponent } from '@shared/icon/icon.component';

@Component({
  selector: 'mc-reminder-undo-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  host: { role: 'status' },
  template: `
    <span class="text">{{ i18n.t('reminders.deletedToast', { title: title() }) }}</span>
    <button type="button" class="mc-btn" (click)="undo.emit()">
      {{ i18n.t('reminders.undo') }}
    </button>
    <button
      type="button"
      class="mc-btn mc-btn--quiet mc-btn--icon"
      [attr.aria-label]="i18n.t('common.close')"
      (click)="dismiss.emit()"
    >
      <mc-icon name="x" />
    </button>
  `,
  styles: `
    :host {
      position: fixed;
      bottom: calc(var(--mc-bottom-nav-h, 0px) + var(--mc-mini-player-h, 0px) + 16px);
      left: 50%;
      z-index: 200;
      display: flex;
      align-items: center;
      gap: 8px;
      width: max-content;
      max-width: calc(100vw - 32px);
      padding: 8px 8px 8px 16px;
      border: 1px solid var(--mc-border-default);
      border-radius: 10px;
      background: var(--mc-bg-elevated);
      box-shadow: var(--mc-shadow-md);
      font-size: 14px;
      transform: translateX(-50%);
    }
    .text {
      min-width: 0;
      overflow-wrap: anywhere;
    }
  `,
})
export class ReminderUndoToastComponent {
  readonly title = input.required<string>();
  readonly undo = output<void>();
  readonly dismiss = output<void>();

  protected readonly i18n = inject(I18nService);
}
