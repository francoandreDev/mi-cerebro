import type { OnDestroy, OnInit } from '@angular/core';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { ErrorService } from '@core/errors/error.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { SettingsService } from '@core/settings/settings.service';
import { ShortcutsService } from '@core/shortcuts/shortcuts.service';
import { TutorialService } from '@core/tutorials/tutorial.service';
import { AutocommitService } from '@core/versioning/autocommit.service';
import type { ChangedPath } from '@core/versioning/change-summary';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';

import { ChangeDetailComponent, type RestoreNotice } from '../components/change-detail.component';
import { ChangeListComponent } from '../components/change-list.component';
import { ChangeReaderService, type ChangeDetail } from '../services/change-reader.service';
import { ChangeRestoreService } from '../services/change-restore.service';
import { HistoryDiffService } from '../services/diff.service';
import { HistoryLoader } from '../services/history-loader.service';
import { HistoryService } from '../services/history.service';
import { isInternalOnly, toChangeRow } from '../utils/change-row';
import { dayLabel, timeOf } from '../utils/day-groups';
import { HISTORY_TUTORIAL } from './history.tutorial';

const PAGE = 40;
const ITEMS = 8;

/** The everyday history: what changed, day by day, and how to go back. */
@Component({
  selector: 'mc-history-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    HistoryLoader,
    HistoryService,
    HistoryDiffService,
    ChangeReaderService,
    ChangeRestoreService,
  ],
  imports: [
    ChangeDetailComponent,
    ChangeListComponent,
    ConfirmDialogComponent,
    EmptyStateComponent,
    TextFieldComponent,
  ],
  templateUrl: './history-list.container.html',
  styleUrl: './history-list.container.css',
})
export class HistoryListContainer implements OnInit, OnDestroy {
  private readonly history = inject(HistoryService);
  private readonly reader = inject(ChangeReaderService);
  private readonly restorer = inject(ChangeRestoreService);
  private readonly autocommit = inject(AutocommitService);
  private readonly settings = inject(SettingsService);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly shortcuts = inject(ShortcutsService);
  private readonly tutorials = inject(TutorialService);

  protected readonly timezone = this.settings.timezone;
  protected readonly confirm = new ConfirmController();
  protected readonly query = signal('');
  protected readonly loaded = signal(false);
  protected readonly saving = signal(false);
  protected readonly restoring = signal(false);
  protected readonly notice = signal<RestoreNotice | null>(null);
  protected readonly selectedOid = signal<string | null>(null);
  protected readonly detail = signal<ChangeDetail | null>(null);
  /** On a phone the open change takes the place of the list. */
  protected readonly detailOpen = signal(false);
  private readonly limit = signal(PAGE);
  private readonly disposers: (() => void)[] = [];

  private readonly rows = computed(() => {
    const digests = this.reader.digests();
    const milestones = this.history.milestonesByOid();
    const t = this.i18n.t.bind(this.i18n);
    return this.history
      .entries()
      .filter((e) => milestones.has(e.oid) || !isInternalOnly(e, digests.get(e.oid)))
      .map((e) =>
        toChangeRow(
          e,
          digests.get(e.oid),
          (milestones.get(e.oid) ?? []).map((m) => m.name),
          t,
        ),
      );
  });
  private readonly matching = computed(() => {
    const q = plain(this.query().trim());
    if (!q) return this.rows();
    return this.rows().filter((r) =>
      plain([r.title, r.summary, this.whenOf(r.date), ...r.milestones].join(' ')).includes(q),
    );
  });
  protected readonly visible = computed(() => this.matching().slice(0, this.limit()));
  protected readonly hasMore = computed(() => this.matching().length > this.limit());
  protected readonly empty = computed(() => this.loaded() && this.rows().length === 0);
  protected readonly selected = computed(
    () => this.rows().find((r) => r.oid === this.selectedOid()) ?? null,
  );

  ngOnInit(): void {
    this.disposers.push(
      this.tutorials.register(HISTORY_TUTORIAL, { autoStartIfUnseen: true }),
      ...([-1, 1] as const).map((step) =>
        this.shortcuts.register({
          combo: step === -1 ? '[' : ']',
          labelKey: step === -1 ? 'backup.history.shortcut.prev' : 'backup.history.shortcut.next',
          scope: 'editable-safe',
          pageScope: 'history',
          handler: () => this.move(step),
        }),
      ),
    );
    void this.load(this.route.snapshot.queryParamMap.get('oid'));
  }

  ngOnDestroy(): void {
    this.reader.stop();
    for (const dispose of this.disposers) dispose();
  }

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected whenOf(date: Date): string {
    const zone = this.timezone();
    const day = dayLabel(date, new Date(), zone, this.i18n.t.bind(this.i18n));
    return this.t('backup.history.when', { day, time: timeOf(date, zone) });
  }

  protected open(oid: string): void {
    this.detailOpen.set(true);
    if (oid === this.selectedOid()) return;
    this.notice.set(null);
    void this.select(oid);
  }

  protected closeDetail(): void {
    this.detailOpen.set(false);
    queueMicrotask(() => document.getElementById(`change-${this.selectedOid()}`)?.focus());
  }

  protected showAllItems(): void {
    const oid = this.selectedOid();
    if (oid) void this.select(oid, this.detail()?.total);
  }

  protected showMore(): void {
    this.limit.update((n) => n + PAGE);
  }

  protected openYear(): void {
    void this.router.navigate(['/history'], {
      queryParams: { zoom: 'panoramica', oid: this.selectedOid() },
    });
  }

  protected async saveNow(): Promise<void> {
    if (this.saving()) return;
    this.saving.set(true);
    await this.autocommit.commitNow('manual');
    await this.load(null);
    this.saving.set(false);
  }

  protected askRestore(files: readonly ChangedPath[]): void {
    const detail = this.detail();
    if (!detail || this.restoring()) return;
    // why: one thing goes back at once, the way it was read. Past what the panel
    //      shows, the person has not seen what is about to change.
    if (files.length <= detail.items.length || files.length <= ITEMS) {
      void this.restore(detail, files);
      return;
    }
    this.confirm.ask(
      {
        title: this.t('backup.history.restore'),
        message: this.t('backup.history.restoreMany', { n: files.length }),
        confirmLabel: this.t('backup.history.restoreMany.confirm'),
        cancelLabel: this.t('backup.variants.cancel'),
        tone: 'default',
      },
      () => this.restore(detail, files),
    );
  }

  private async restore(detail: ChangeDetail, files: readonly ChangedPath[]): Promise<void> {
    this.restoring.set(true);
    this.notice.set(null);
    try {
      const changed = await this.restorer.run(detail.oid, detail.parent, files);
      if (changed) await this.load(detail.oid);
      this.notice.set(changed ? 'restored' : 'same');
    } catch (e) {
      this.errors.report(e);
    } finally {
      this.restoring.set(false);
    }
  }

  private async load(oid: string | null): Promise<void> {
    await this.history.load();
    this.loaded.set(true);
    const target = this.rows().find((r) => r.oid === oid);
    if (target && oid) this.detailOpen.set(true);
    const pick = target ?? this.rows()[0];
    if (pick && pick.oid !== this.selectedOid()) await this.select(pick.oid);
    await this.reader.readAll(this.history.entries().map((e) => e.oid));
  }

  private async select(oid: string, limit = ITEMS): Promise<void> {
    this.selectedOid.set(oid);
    if (this.detail()?.oid !== oid) this.detail.set(null);
    const detail = await this.reader.detail(oid, limit);
    // why: a slow read must not replace what the person opened meanwhile.
    if (this.selectedOid() === oid) this.detail.set(detail);
  }

  private move(step: 1 | -1): void {
    const list = this.visible();
    const at = list.findIndex((r) => r.oid === this.selectedOid());
    const next = list[at + step];
    if (!next) return;
    this.open(next.oid);
    document.getElementById(`change-${next.oid}`)?.scrollIntoView({ block: 'nearest' });
  }
}

const plain = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
