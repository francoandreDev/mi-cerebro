import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ErrorService } from '@core/errors/error.service';
import { ExportZipService } from '@core/export/export-zip.service';
import { I18nService } from '@core/i18n/i18n.service';
import { SettingsService } from '@core/settings/settings.service';
import { RemoteService } from '@core/versioning/remote.service';

import { NumberFieldComponent } from '../components/number-field.component';
import { SettingRowComponent } from '../components/setting-row.component';
import type { SettingId } from '../utils/settings-catalog';

@Component({
  selector: 'mc-backup-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NumberFieldComponent, RouterLink, SettingRowComponent],
  templateUrl: './backup-section.container.html',
  styleUrl: './section.css',
})
export class BackupSectionContainer {
  protected readonly i18n = inject(I18nService);
  protected readonly settings = inject(SettingsService);
  protected readonly remote = inject(RemoteService);
  private readonly exportZip = inject(ExportZipService);
  private readonly errors = inject(ErrorService);

  readonly visible = input.required<ReadonlySet<SettingId>>();

  protected readonly allVariants = signal(false);
  protected readonly withAssets = signal(true);
  protected readonly exporting = this.exportZip.isRunning;
  protected readonly exportStatus = computed<string | null>(() => {
    const { phase, count } = this.exportZip.progress();
    if (phase === 'walking') return this.i18n.t('settings.export.progress.walking', { count });
    if (phase === 'compressing') {
      return this.i18n.t('settings.export.progress.compressing', { count });
    }
    return phase === 'done' ? this.i18n.t('settings.export.progress.done') : null;
  });

  protected checked(event: Event): boolean {
    return (event.target as HTMLInputElement).checked;
  }

  protected async runExport(): Promise<void> {
    try {
      await this.exportZip.exportToDownload({
        includeAllVariants: this.allVariants(),
        includeAssets: this.withAssets(),
      });
    } catch (e) {
      this.errors.report(e);
    }
  }
}
