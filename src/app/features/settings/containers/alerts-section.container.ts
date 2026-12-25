import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { LEAD_PRESETS } from '@core/reminders/goal-cadence.utils';
import { SettingsService } from '@core/settings/settings.service';
import type { DoveFlight } from '@core/settings/settings.types';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';

import { NumberFieldComponent } from '../components/number-field.component';
import { SettingRowComponent } from '../components/setting-row.component';
import type { SettingId } from '../utils/settings-catalog';

const DOVES: readonly DoveFlight[] = ['always', 'reminders', 'never'];

@Component({
  selector: 'mc-alerts-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MenuButtonComponent, NumberFieldComponent, SettingRowComponent],
  template: `
    @if (visible().has('lead')) {
      <mc-setting-row
        data-tutorial="setting-lead"
        [title]="i18n.t('backup.settings.lead')"
        [hint]="i18n.t('backup.settings.lead.hint')"
      >
        <mc-menu-button
          variant="secondary"
          [label]="leadLabel()"
          [options]="leadOptions()"
          (choose)="settings.setReminderLeadMinutes(+$event)"
        />
      </mc-setting-row>
    }
    @if (visible().has('doves')) {
      <mc-setting-row
        [title]="i18n.t('backup.settings.doves')"
        [hint]="i18n.t('backup.settings.doves.hint')"
      >
        <mc-menu-button
          variant="secondary"
          [label]="doveLabel()"
          [options]="doveOptions()"
          (choose)="onDoves($event)"
        />
      </mc-setting-row>
    }
    @if (visible().has('goalsDormant')) {
      <mc-setting-row
        data-tutorial="setting-goals-dormant"
        [title]="i18n.t('backup.settings.goalsDormant')"
        [hint]="i18n.t('backup.settings.goalsDormant.hint')"
      >
        <mc-number-field
          [label]="i18n.t('backup.settings.goalsDormant')"
          [unit]="i18n.t('backup.settings.unit.days')"
          [min]="1"
          [max]="365"
          [value]="settings.state().goals.dormantThresholdDays"
          (saved)="settings.setGoalsDormantThreshold($event)"
        />
      </mc-setting-row>
    }
  `,
})
export class AlertsSectionContainer {
  protected readonly i18n = inject(I18nService);
  protected readonly settings = inject(SettingsService);
  readonly visible = input.required<ReadonlySet<SettingId>>();

  private readonly reminders = computed(() => this.settings.state().reminders);

  protected readonly leadOptions = computed<readonly MenuOption[]>(() =>
    LEAD_PRESETS.map((p) => ({
      key: String(p.minutes),
      label: this.i18n.t(p.labelKey as TranslationKey),
      checked: p.minutes === this.reminders().leadMinutes,
    })),
  );
  protected readonly leadLabel = computed(
    () =>
      this.leadOptions().find((o) => o.checked)?.label ??
      this.i18n.t('backup.settings.lead.other', { n: this.reminders().leadMinutes }),
  );

  private readonly doves = computed(() => this.reminders().doves ?? 'reminders');
  protected readonly doveLabel = computed(() =>
    this.i18n.t(`backup.settings.doves.${this.doves()}`),
  );
  protected readonly doveOptions = computed<readonly MenuOption[]>(() =>
    DOVES.map((key) => ({
      key,
      label: this.i18n.t(`backup.settings.doves.${key}`),
      checked: key === this.doves(),
    })),
  );

  protected onDoves(key: string): void {
    this.settings.setDoveFlight(key as DoveFlight);
  }
}
