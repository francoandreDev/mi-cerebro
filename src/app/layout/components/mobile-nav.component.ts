import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { IconComponent } from '@shared/icon/icon.component';
import type { IconName } from '@shared/icon/icons.data';

export type MobileNavKey = 'today' | 'notes' | 'create' | 'tasks' | 'more';

const ITEMS: readonly {
  readonly key: MobileNavKey;
  readonly icon: IconName;
  readonly label: TranslationKey;
}[] = [
  { key: 'today', icon: 'today', label: 'shell.nav.today' },
  { key: 'notes', icon: 'note', label: 'tree.type.notes' },
  { key: 'create', icon: 'plus', label: 'shell.mobile.create' },
  { key: 'tasks', icon: 'check-square', label: 'tree.type.tasks' },
  { key: 'more', icon: 'list-bullets', label: 'shell.mobile.more' },
];

@Component({
  selector: 'mc-mobile-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <nav [attr.aria-label]="i18n.t('shell.mobile.label')">
      @for (item of items; track item.key) {
        <button
          type="button"
          class="tab"
          [class.create]="item.key === 'create'"
          [class.active]="item.key === active()"
          [attr.data-tab]="item.key"
          [attr.aria-current]="item.key === active() && !opensPanel(item.key) ? 'page' : null"
          [attr.aria-expanded]="opensPanel(item.key) ? panel() === item.key : null"
          (click)="pick.emit(item.key)"
        >
          <mc-icon [name]="item.icon" />
          {{ i18n.t(item.label) }}
          @if (item.key === 'more' && badge() > 0) {
            <span class="badge" aria-hidden="true"></span>
          }
        </button>
      }
    </nav>
  `,
  styles: `
    nav {
      display: flex;
      border-top: 1px solid var(--mc-border-default);
      background: var(--mc-bg-surface);
      padding-bottom: env(safe-area-inset-bottom, 0px);
    }
    .tab {
      position: relative;
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      min-width: 0;
      min-height: 64px;
      color: var(--mc-fg-muted);
      font-size: 12px;
    }
    .tab mc-icon {
      font-size: 22px;
    }
    .tab.active,
    .tab.create {
      color: var(--mc-accent-text);
    }
    .tab:focus-visible {
      outline-offset: -3px;
      box-shadow: none;
    }
    .badge {
      position: absolute;
      top: 10px;
      left: calc(50% + 10px);
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--mc-state-danger);
    }
  `,
})
export class MobileNavComponent {
  /** Tab of the current page; 'more' for every page without its own tab. */
  readonly active = input.required<MobileNavKey>();
  readonly panel = input<'create' | 'more' | null>(null);
  readonly badge = input(0);
  readonly pick = output<MobileNavKey>();

  protected readonly i18n = inject(I18nService);
  protected readonly items = ITEMS;

  protected opensPanel(key: MobileNavKey): boolean {
    return key === 'create' || key === 'more';
  }
}
