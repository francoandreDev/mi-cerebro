import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { IconComponent } from '@shared/icon/icon.component';
import type { IconName } from '@shared/icon/icons.data';

interface FolderRow {
  readonly dir: string;
  readonly icon: IconName;
  readonly about: TranslationKey;
}

// why: real directory names, created as shown by the workspace initializer.
const FOLDERS: readonly FolderRow[] = [
  { dir: 'notes', icon: 'note', about: 'onboarding.welcome.dir.notes' },
  { dir: 'tasks', icon: 'check-square', about: 'onboarding.welcome.dir.tasks' },
  { dir: 'goals', icon: 'target', about: 'onboarding.welcome.dir.goals' },
  { dir: 'writings', icon: 'pen-nib', about: 'onboarding.welcome.dir.writings' },
  { dir: 'books', icon: 'books', about: 'onboarding.welcome.dir.books' },
  { dir: 'images', icon: 'image', about: 'onboarding.welcome.dir.images' },
  { dir: 'music', icon: 'music-notes', about: 'onboarding.welcome.dir.music' },
];

@Component({
  selector: 'mc-welcome-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <section class="intro">
      <h1>{{ i18n.t('onboarding.welcome.headline') }}</h1>
      <p class="lead">{{ i18n.t('onboarding.welcome.lead') }}</p>
      <button type="button" class="mc-btn mc-btn--primary" (click)="choose.emit()">
        <mc-icon name="folder" />
        {{ i18n.t('common.chooseFolder') }}
      </button>
      <p class="returning">{{ i18n.t('onboarding.welcome.returning') }}</p>
    </section>
    <section class="mc-panel preview" [attr.aria-label]="i18n.t('onboarding.welcome.previewLabel')">
      <p class="path">{{ i18n.t('onboarding.welcome.previewPath') }}</p>
      <ul>
        @for (row of folders; track row.dir) {
          <li>
            <mc-icon [name]="row.icon" />
            <span class="name">{{ row.dir }}</span>
            <span class="about">{{ i18n.t(row.about) }}</span>
          </li>
        }
      </ul>
    </section>
  `,
  styleUrl: './welcome-card.component.css',
})
export class WelcomeCardComponent {
  readonly choose = output<void>();
  protected readonly i18n = inject(I18nService);
  protected readonly folders = FOLDERS;
}
