import type { ElementRef } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

import { ErrorService } from '@core/errors/error.service';
import { WorkspaceRefreshService } from '@core/fs/workspace-refresh.service';
import { I18nService } from '@core/i18n/i18n.service';
import { SettingsService, isValidTimezone } from '@core/settings/settings.service';

import { SettingRowComponent } from '../components/setting-row.component';
import type { SettingId } from '../utils/settings-catalog';
import { supportedTimezones } from '../utils/timezones';

@Component({
  selector: 'mc-workspace-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SettingRowComponent],
  template: `
    @if (visible().has('timezone')) {
      <mc-setting-row
        data-tutorial="setting-timezone"
        [title]="i18n.t('backup.settings.timezone')"
        [hint]="timezoneHint()"
      >
        <button
          type="button"
          class="mc-btn"
          [attr.aria-expanded]="editingZone()"
          (click)="toggleZone()"
        >
          {{ i18n.t(editingZone() ? 'backup.settings.close' : 'backup.settings.change') }}
        </button>
        @if (editingZone()) {
          <form below (submit)="$event.preventDefault(); applyZone(zone.value)">
            <input
              #zone
              class="text"
              list="mc-timezones"
              autocomplete="off"
              spellcheck="false"
              [value]="settings.state().timezone"
              [attr.aria-label]="i18n.t('backup.settings.timezone')"
              (input)="zoneError.set(false)"
            />
            <datalist id="mc-timezones">
              @for (tz of timezones; track tz) {
                <option [value]="tz"></option>
              }
            </datalist>
            <button type="submit" class="mc-btn mc-btn--primary">
              {{ i18n.t('backup.settings.save') }}
            </button>
            @if (systemZone && systemZone !== settings.state().timezone) {
              <button type="button" class="mc-btn" (click)="applyZone(systemZone)">
                {{ i18n.t('backup.settings.timezone.useSystem') }}
              </button>
            }
            @if (zoneError()) {
              <p class="error" role="alert">{{ i18n.t('settings.timezone.invalid') }}</p>
            }
          </form>
        }
      </mc-setting-row>
    }
    @if (visible().has('reindex')) {
      <mc-setting-row
        data-tutorial="setting-reindex"
        [title]="i18n.t('backup.settings.reindex')"
        [hint]="i18n.t('backup.settings.reindex.hint')"
      >
        @if (reindex() === 'done') {
          <span class="status" role="status">{{ i18n.t('backup.settings.reindex.done') }}</span>
        }
        <button
          type="button"
          class="mc-btn"
          [disabled]="reindex() === 'running'"
          (click)="runReindex()"
        >
          {{
            i18n.t(
              reindex() === 'running'
                ? 'backup.settings.reindex.busy'
                : 'backup.settings.reindex.run'
            )
          }}
        </button>
      </mc-setting-row>
    }
    @if (visible().has('authorBio')) {
      <mc-setting-row
        data-tutorial="setting-author"
        [stacked]="true"
        [title]="i18n.t('backup.settings.authorBio')"
        [hint]="i18n.t('backup.settings.authorBio.hint')"
      >
        <textarea
          #bio
          class="text"
          rows="4"
          [value]="settings.state().authorBio"
          [attr.aria-label]="i18n.t('backup.settings.authorBio')"
          (change)="settings.setAuthorBio(bio.value)"
        ></textarea>
      </mc-setting-row>
    }
  `,
  styleUrl: './section.css',
})
export class WorkspaceSectionContainer {
  protected readonly i18n = inject(I18nService);
  protected readonly settings = inject(SettingsService);
  private readonly refresh = inject(WorkspaceRefreshService);
  private readonly errors = inject(ErrorService);
  private readonly zone = viewChild<ElementRef<HTMLInputElement>>('zone');

  readonly visible = input.required<ReadonlySet<SettingId>>();

  protected readonly timezones = supportedTimezones();
  protected readonly systemZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  protected readonly editingZone = signal(false);
  protected readonly zoneError = signal(false);
  protected readonly reindex = signal<'idle' | 'running' | 'done'>('idle');

  protected readonly timezoneHint = computed(() => {
    const zone = this.settings.state().timezone;
    return zone === this.systemZone
      ? this.i18n.t('backup.settings.timezone.hint', { zone })
      : this.i18n.t('backup.settings.timezone.other', { zone, system: this.systemZone });
  });

  protected toggleZone(): void {
    this.zoneError.set(false);
    this.editingZone.update((open) => !open);
    // why: the field starts with the current zone; selected, the first key replaces it.
    setTimeout(() => this.zone()?.nativeElement.select());
  }

  protected applyZone(value: string): void {
    const zone = value.trim();
    if (!isValidTimezone(zone)) {
      this.zoneError.set(true);
      return;
    }
    this.settings.setTimezone(zone);
    this.editingZone.set(false);
  }

  protected async runReindex(): Promise<void> {
    this.reindex.set('running');
    try {
      await this.refresh.refreshAll();
      this.reindex.set('done');
    } catch (e) {
      this.reindex.set('idle');
      this.errors.report(e);
    }
  }
}
