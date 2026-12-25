import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import type { DashboardRecentEntry, DashboardResurfaceMode } from '@core/dashboard/dashboard.types';
import { I18nService } from '@core/i18n/i18n.service';
import { IconComponent } from '@shared/icon/icon.component';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';

import { EntryRowComponent } from './entry-row.component';

@Component({
  selector: 'mc-resurface',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EntryRowComponent, IconComponent, MenuButtonComponent],
  template: `
    <div class="head">
      <h2 class="mc-section-title">{{ i18n.t('today.resurface.title') }}</h2>
      <mc-menu-button
        variant="quiet"
        icon="dots-three-vertical"
        [iconOnly]="true"
        [label]="i18n.t('today.resurface.mode')"
        [options]="options()"
        (choose)="onChoose($event)"
      />
    </div>
    <ul>
      @for (entry of entries(); track entry.id) {
        <li>
          <mc-entry-row [entry]="entry" [now]="now()" (open)="open.emit(entry)">
            <button
              type="button"
              class="mc-btn mc-btn--quiet mc-btn--icon"
              [attr.aria-label]="i18n.t('today.resurface.dismiss', { title: entry.title })"
              (click)="dismiss.emit(entry)"
            >
              <mc-icon name="x" />
            </button>
          </mc-entry-row>
        </li>
      }
    </ul>
  `,
  styleUrl: './section-heading.css',
  styles: `
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin: -9px 0;
    }
  `,
})
export class ResurfaceComponent {
  readonly entries = input.required<readonly DashboardRecentEntry[]>();
  readonly now = input.required<Date>();
  readonly mode = input.required<DashboardResurfaceMode>();
  readonly relatedAvailable = input.required<boolean>();
  readonly open = output<DashboardRecentEntry>();
  readonly shuffle = output<void>();
  readonly dismiss = output<DashboardRecentEntry>();
  readonly modeChange = output<DashboardResurfaceMode>();

  protected readonly i18n = inject(I18nService);

  protected readonly options = computed<readonly MenuOption[]>(() => {
    const random = this.mode() === 'random';
    const shuffle: MenuOption = {
      key: 'shuffle',
      label: this.i18n.t('today.resurface.shuffle'),
      icon: 'shuffle',
      disabled: !random,
    };
    if (!this.relatedAvailable()) return [shuffle];
    return [
      shuffle,
      {
        key: 'random',
        label: this.i18n.t('today.resurface.random'),
        checked: random,
        separator: true,
      },
      { key: 'related', label: this.i18n.t('today.resurface.related'), checked: !random },
    ];
  });

  protected onChoose(key: string): void {
    if (key === 'shuffle') this.shuffle.emit();
    else this.modeChange.emit(key as DashboardResurfaceMode);
  }
}
