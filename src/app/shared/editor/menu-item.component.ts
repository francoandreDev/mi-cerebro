import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { IconComponent } from '@shared/icon/icon.component';
import type { IconName } from '@shared/icon/icons.data';

@Component({
  selector: 'mc-menu-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <button
      type="button"
      class="item"
      [class.danger]="danger()"
      [attr.role]="checked() === null ? 'menuitem' : 'menuitemcheckbox'"
      [attr.aria-checked]="checked()"
      [disabled]="disabled()"
      (click)="picked.emit()"
    >
      @if (icon(); as name) {
        <mc-icon [name]="name" />
      }
      <span class="label">{{ label() }}</span>
      @if (checked()) {
        <mc-icon name="check" class="check" />
      } @else if (hint()) {
        <kbd>{{ hint() }}</kbd>
      }
    </button>
  `,
  styles: `
    :host {
      display: block;
    }
    .item {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      min-height: 36px;
      padding: 0 10px;
      border-radius: 6px;
      color: var(--mc-fg-primary);
      font-size: 14px;
      text-align: left;
    }
    .item mc-icon {
      font-size: 16px;
      color: var(--mc-fg-muted);
    }
    .item .check {
      color: var(--mc-accent-primary);
    }
    .item:hover:not(:disabled) {
      background: var(--mc-bg-hover);
    }
    .item:focus-visible {
      outline: 2px solid var(--mc-accent-primary);
      outline-offset: -2px;
      box-shadow: none;
    }
    .item:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .label {
      flex: 1;
    }
    .danger,
    .danger mc-icon {
      color: var(--mc-danger-text);
    }
    kbd {
      color: var(--mc-fg-muted);
      font: 12px var(--mc-font-sans);
    }
  `,
})
export class MenuItemComponent {
  readonly label = input.required<string>();
  readonly icon = input<IconName | null>(null);
  /** Keyboard shortcut shown at the end of the row. */
  readonly hint = input<string>('');
  /** `null` = one-shot action; a boolean turns it into an on/off item. */
  readonly checked = input<boolean | null>(null);
  readonly danger = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly picked = output<void>();
}
