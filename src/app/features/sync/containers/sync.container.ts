import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';

import { ErrorService } from '@core/errors/error.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { SettingsService } from '@core/settings/settings.service';
import { AutoPushService } from '@core/versioning/auto-push.service';
import { RemoteService } from '@core/versioning/remote.service';
import { localDateKey, type RemoteConfig } from '@core/versioning/remote.types';
import { VariantsService } from '@core/versioning/variants.service';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';
import { McShortDatePipe } from '@shared/pipes/mc-date.pipe';
import { BackupHeaderComponent } from '@shared/ui/backup-header.component';

import { GithubSetupComponent } from '../components/github-setup.component';
import { GithubVariantsComponent } from '../components/github-variants.component';
import { buildCopyRows } from '../utils/copy-rows.utils';
import { registerSyncTutorial } from './sync.tutorial';

const TICK_MS = 15_000;
const SKIP_NOTICE_MS = 4_000;

@Component({
  selector: 'mc-sync',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    BackupHeaderComponent,
    ConfirmDialogComponent,
    GithubSetupComponent,
    GithubVariantsComponent,
    McShortDatePipe,
    MenuButtonComponent,
  ],
  templateUrl: './sync.container.html',
  styleUrl: './sync.container.css',
})
export class SyncContainer {
  private readonly remote = inject(RemoteService);
  private readonly variants = inject(VariantsService);
  private readonly settings = inject(SettingsService);
  private readonly i18n = inject(I18nService);
  private readonly errors = inject(ErrorService);
  private readonly autoPush = inject(AutoPushService);

  // why: the countdown and "today" depend on the wall clock, not on a signal.
  private readonly nowTick = signal(Date.now());
  private readonly saving = signal(false);

  protected readonly confirm = new ConfirmController();
  protected readonly changing = signal(false);
  protected readonly skipNotice = signal(false);

  protected readonly versioning = computed(() => this.settings.state().versioning);
  protected readonly config = this.remote.config;
  protected readonly showSetup = computed(() => !this.remote.isConfigured() || this.changing());
  protected readonly isPushing = this.remote.isPushing;
  protected readonly isFetching = this.remote.isFetching;
  protected readonly busy = computed(() => this.isPushing() || this.isFetching() || this.saving());
  protected readonly hasDivergence = this.remote.hasDivergence;
  protected readonly lastPushAt = this.remote.lastPushAt;
  protected readonly lastBulkAt = this.remote.lastBulkAt;

  protected readonly variantNames = computed(() =>
    this.variants
      .file()
      .variants.filter((v) => !v.pendingDelete)
      .map((v) => v.name),
  );

  protected readonly rows = computed(() =>
    buildCopyRows(
      this.variants.file().variants,
      this.remote.lastPushOutcomes(),
      this.remote.lastFetchOutcomes(),
      this.remote.divergentRefs().map((d) => d.ref),
    ),
  );

  // why: the core stamps the last upload even when every part failed.
  protected readonly allFailed = computed(() => {
    const last = this.remote.lastPushOutcomes();
    return !!last?.length && last.every((o) => o.status === 'error');
  });

  protected readonly summary = computed<string | null>(() => {
    const last = this.remote.lastPushOutcomes() ?? this.remote.lastFetchOutcomes();
    if (!last) return null;
    const errors = last.filter((o) => o.status === 'error').length;
    return errors === 0
      ? this.t('backup.github.summary.ok')
      : this.t('backup.github.summary.partial', { errors, total: last.length });
  });

  protected readonly uploadsToday = computed(() => {
    this.nowTick();
    const count = this.remote.dispatchCount();
    return count?.date === localDateKey(new Date()) ? count.count : 0;
  });

  /** Minutes and seconds until an automatic upload is allowed again; null when it already is. */
  protected readonly waitLabel = computed<string | null>(() => {
    const cfg = this.versioning();
    const last = this.lastPushAt();
    if (!cfg.pushAfterAutocommit || !last) return null;
    const left = cfg.pushThrottleMinutes * 60_000 - (this.nowTick() - new Date(last).getTime());
    if (left <= 0) return null;
    const seconds = Math.ceil(left / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  });

  protected readonly moreOptions = computed<readonly MenuOption[]>(() => [
    {
      key: 'push-active',
      label: this.t('backup.github.more.active'),
      disabled: this.busy() || this.hasDivergence(),
    },
    {
      key: 'sound',
      label: this.t('backup.github.more.sound'),
      checked: !this.settings.state().sync.muted,
    },
    { key: 'change', label: this.t('backup.github.more.change'), separator: true },
    { key: 'clear', label: this.t('backup.github.more.clear'), danger: true },
  ]);

  constructor() {
    registerSyncTutorial();
    const destroyRef = inject(DestroyRef);
    const interval = setInterval(() => this.nowTick.set(Date.now()), TICK_MS);
    destroyRef.onDestroy(() => clearInterval(interval));
    this.watchSkippedUploads(destroyRef);
  }

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected async connect(config: RemoteConfig, upload: boolean): Promise<void> {
    this.saving.set(true);
    try {
      await this.remote.configure(config);
      if (upload) await this.remote.pushAll();
      this.changing.set(false);
    } catch (e) {
      // why: once the connection is stored, the status screen is where a failed
      //      upload can be read part by part and tried again.
      this.changing.set(false);
      this.errors.report(e);
    } finally {
      this.saving.set(false);
    }
  }

  protected async run(action: 'pushAll' | 'fetchAll' | 'pushActiveMain'): Promise<void> {
    try {
      await this.remote[action]();
    } catch (e) {
      this.errors.report(e);
    } finally {
      this.nowTick.set(Date.now());
    }
  }

  protected onMore(key: string): void {
    if (key === 'push-active') void this.run('pushActiveMain');
    else if (key === 'sound') this.settings.setSyncMuted(!this.settings.state().sync.muted);
    else if (key === 'change') this.changing.set(true);
    else if (key === 'clear') this.askClear();
  }

  protected onAutoToggle(event: Event): void {
    this.settings.setPushAfterAutocommit((event.target as HTMLInputElement).checked);
  }

  protected onWaitChange(event: Event): void {
    const field = event.target as HTMLInputElement;
    const minutes = Number(field.value);
    if (field.value.trim() !== '' && Number.isFinite(minutes)) {
      this.settings.setPushThrottleMinutes(minutes);
    }
    field.value = String(this.versioning().pushThrottleMinutes);
  }

  private askClear(): void {
    this.confirm.ask(
      {
        title: this.t('backup.github.clear.title'),
        message: this.t('backup.github.clear.message'),
        confirmLabel: this.t('backup.github.clear.confirm'),
        cancelLabel: this.t('backup.github.clear.cancel'),
        tone: 'danger',
      },
      async () => {
        try {
          await this.remote.clear();
        } catch (e) {
          this.errors.report(e);
        }
      },
    );
  }

  // why: an automatic upload skipped because another one was running
  //      (MCB-NET-008) shows up as a short notice, not as an error.
  private watchSkippedUploads(destroyRef: DestroyRef): void {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const seenAtStart = untracked(this.autoPush.lastSkipAt);
    effect(() => {
      const at = this.autoPush.lastSkipAt();
      if (at === null || at === seenAtStart) return;
      this.skipNotice.set(true);
      clearTimeout(timer);
      timer = setTimeout(() => this.skipNotice.set(false), SKIP_NOTICE_MS);
    });
    destroyRef.onDestroy(() => clearTimeout(timer));
  }
}
