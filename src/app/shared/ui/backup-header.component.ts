import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';

import { PageHeaderComponent } from './page-header.component';

const TABS: readonly { readonly route: string; readonly label: TranslationKey }[] = [
  { route: '/history', label: 'shell.backup.history' },
  { route: '/variants', label: 'shell.backup.variants' },
  { route: '/sync', label: 'shell.backup.github' },
  { route: '/trash', label: 'shell.backup.trash' },
];

// why: Respaldo is one section made of four routes; each page mounts this same
//      header so the tabs never move, and projects its own actions after them.
@Component({
  selector: 'mc-backup-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeaderComponent, RouterLink, RouterLinkActive],
  template: `
    <mc-page-header [title]="i18n.t('shell.nav.backup')">
      <nav class="group" [attr.aria-label]="i18n.t('shell.backup.tabs')">
        @for (tab of tabs; track tab.route) {
          <a
            class="option"
            [routerLink]="tab.route"
            routerLinkActive
            ariaCurrentWhenActive="page"
            >{{ i18n.t(tab.label) }}</a
          >
        }
      </nav>
      <ng-content />
    </mc-page-header>
  `,
  styleUrl: './segmented.component.css',
})
export class BackupHeaderComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly tabs = TABS;
}
