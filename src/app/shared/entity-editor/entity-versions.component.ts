import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { I18nService } from '@core/i18n/i18n.service';
import { SettingsService } from '@core/settings/settings.service';
import { MilestoneDistanceContainer } from '@shared/editor/milestone-distance.container';
import { shortDate } from '@shared/utils/short-date';

// Last saved change of the entity, linking to the history where any earlier
// version can be restored.
@Component({
  selector: 'mc-entity-versions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MilestoneDistanceContainer, RouterLink],
  template: `
    <a routerLink="/history" [attr.aria-label]="i18n.t('entity.versions.open', { when: when() })">{{
      when()
    }}</a>
    <mc-milestone-distance />
  `,
  styles: `
    a {
      color: var(--mc-fg-muted);
      font-size: 14px;
    }
    a:hover {
      color: var(--mc-fg-primary);
    }
  `,
})
export class EntityVersionsComponent {
  readonly updatedAt = input.required<string>();

  protected readonly i18n = inject(I18nService);
  private readonly settings = inject(SettingsService);
  protected readonly when = computed(() => {
    const [now, timezone] = [new Date(), this.settings.timezone()];
    const text = shortDate(this.updatedAt(), 'when', now, timezone);
    const today = shortDate(this.updatedAt(), 'day', now, timezone) === 'Hoy';
    return today ? this.i18n.t('entity.versions.today', { time: text }) : text;
  });
}
