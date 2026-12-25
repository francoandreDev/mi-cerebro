import type { OnInit } from '@angular/core';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { ErrorService } from '@core/errors/error.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { SettingsService } from '@core/settings/settings.service';
import {
  countKinds,
  genderOf,
  kindCountsText,
  type ChangedPath,
} from '@core/versioning/change-summary';
import { RestoreService } from '@core/versioning/restore.service';
import { SwitchVariantService } from '@core/versioning/switch-variant.service';
import { isDormant } from '@core/versioning/variants-activity';
import { VariantsService } from '@core/versioning/variants.service';
import { PRINCIPAL_VARIANT_ID, type Variant } from '@core/versioning/variants.types';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { IconComponent } from '@shared/icon/icon.component';
import { BackupHeaderComponent } from '@shared/ui/backup-header.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';

import {
  VariantFormComponent,
  type CreateVariantRequest,
} from '../components/variant-form.component';
import { VariantMapComponent } from '../components/variant-map.component';
import { VariantRowComponent } from '../components/variant-row.component';
import { VariantChangesService } from '../services/variant-changes.service';
import { registerVariantsTutorials } from './variants.tutorial';

const SEARCH_FROM = 7;
const DAY_MS = 86_400_000;
const EXAMPLE_COLOR = '#a9c8ff';

@Component({
  selector: 'mc-variants-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [VariantChangesService],
  imports: [
    BackupHeaderComponent,
    ConfirmDialogComponent,
    EmptyStateComponent,
    IconComponent,
    TextFieldComponent,
    VariantFormComponent,
    VariantMapComponent,
    VariantRowComponent,
  ],
  templateUrl: './variants.container.html',
  styleUrl: './variants.container.css',
})
export class VariantsContainer implements OnInit {
  private readonly variants = inject(VariantsService);
  private readonly restore = inject(RestoreService);
  private readonly switcher = inject(SwitchVariantService);
  private readonly changes = inject(VariantChangesService);
  private readonly settings = inject(SettingsService);
  private readonly i18n = inject(I18nService);
  private readonly errors = inject(ErrorService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly confirm = new ConfirmController();
  protected readonly creating = signal(false);
  protected readonly query = signal('');
  protected readonly mergedName = signal<string | null>(null);
  private readonly working = signal(false);
  private readonly differences = signal<ReadonlyMap<string, readonly ChangedPath[]>>(new Map());

  protected readonly busy = computed(() => this.working() || !!this.switcher.switching());
  protected readonly activeId = computed(() => this.variants.file().activeId);
  protected readonly all = computed(() =>
    this.variants
      .file()
      .variants.filter((v) => !v.pendingDelete)
      .sort((a, b) => Number(b.protected) - Number(a.protected)),
  );
  protected readonly searchable = computed(() => this.all().length >= SEARCH_FROM);
  protected readonly visible = computed(() => {
    const q = this.searchable() ? this.query().trim().toLowerCase() : '';
    return q ? this.all().filter((v) => v.name.toLowerCase().includes(q)) : this.all();
  });

  /** The drawing uses a real variant when there is one: the active, or the latest touched. */
  protected readonly drawn = computed(() => {
    const own = this.all().filter((v) => !v.protected);
    const pick =
      own.find((v) => v.id === this.activeId()) ??
      own.sort((a, b) => b.lastActivityAt - a.lastActivityAt)[0];
    return {
      principal: this.principal()?.name ?? '',
      name: pick?.name ?? this.t('backup.variants.map.example'),
      color: pick?.color ?? EXAMPLE_COLOR,
    };
  });

  private readonly principal = computed(() =>
    this.all().find((v) => v.id === PRINCIPAL_VARIANT_ID),
  );

  constructor() {
    registerVariantsTutorials();
  }

  async ngOnInit(): Promise<void> {
    try {
      await this.variants.refresh();
      await this.variants.refreshActivity(this.dormantDays());
      this.readMergedParam();
      await this.compareAll();
    } catch (e) {
      this.errors.report(e);
    }
  }

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected summary(v: Variant): string {
    const out: string[] = [];
    if (v.id === this.activeId()) out.push(this.t('backup.variants.active'));
    if (v.protected) return [...out, this.t('backup.variants.always')].join(' ');
    if (isDormant(v.lastActivityAt, this.dormantDays(), Date.now())) {
      const n = Math.floor((Date.now() - v.lastActivityAt) / DAY_MS);
      out.push(this.t('backup.variants.dormant', { n }));
    }
    const parent = this.all().find((p) => p.id === v.parentId);
    if (parent && !parent.protected) {
      out.push(this.t('backup.variants.parent', { name: parent.name }));
    }
    const diff = this.differences().get(v.id);
    out.push(diff ? this.differenceText(diff) : this.t('backup.variants.diff.loading'));
    return out.join(' ');
  }

  protected compare(v: Variant): void {
    void this.router.navigate(['/variants/merge'], {
      queryParams: { from: v.id, into: PRINCIPAL_VARIANT_ID },
    });
  }

  protected openHistory(): void {
    void this.router.navigate(['/history']);
  }

  protected switchTo(v: Variant): Promise<void> {
    return this.run(async () => {
      await this.switcher.switchTo(v.id);
      await this.compareAll();
    });
  }

  protected create(req: CreateVariantRequest): Promise<void> {
    return this.run(async () => {
      // why: a variant forks from the last saved version; without this it would start
      //      without whatever was written since.
      await this.restore.saveCurrent(`pre-variant: snapshot antes de crear ${req.name}`);
      await this.variants.create(req);
      this.creating.set(false);
      await this.compareAll();
    });
  }

  protected rename(v: Variant, name: string): Promise<void> {
    return this.run(async () => {
      await this.variants.rename(v.id, name);
      await this.compareAll();
    });
  }

  protected recolor(v: Variant, color: string): Promise<void> {
    return this.run(() => this.variants.setColor(v.id, color));
  }

  protected askRemove(v: Variant): void {
    const diff = this.differences().get(v.id) ?? [];
    const what = kindCountsText(countKinds(diff), this.i18n.t.bind(this.i18n));
    this.confirm.ask(
      {
        title: this.t('backup.variants.delete.title', { name: v.name }),
        message: [
          ...(diff.length > 0 ? [this.t('backup.variants.delete.diff', { what })] : []),
          this.t('backup.variants.delete.text'),
        ].join(' '),
        confirmLabel: this.t('backup.variants.delete.confirm'),
        cancelLabel: this.t('backup.variants.cancel'),
        tone: 'danger',
      },
      () => this.run(() => this.variants.delete(v.id)),
    );
  }

  private differenceText(diff: readonly ChangedPath[]): string {
    const counts = countKinds(diff);
    const what = kindCountsText(counts, this.i18n.t.bind(this.i18n));
    if (counts.length === 0) return this.t('backup.variants.same');
    if (counts.length > 1) return this.t('backup.variants.diff.mixed', { what });
    const { kind, n } = counts[0]!;
    const form = `${n === 1 ? 'one' : 'many'}.${genderOf(kind)}`;
    return this.t(`backup.variants.diff.${form}` as TranslationKey, { what });
  }

  private async compareAll(): Promise<void> {
    const base = this.principal();
    if (!base) return;
    for (const v of this.all()) {
      if (v.protected) continue;
      const found = await this.changes.against(v, base);
      this.differences.update((m) => new Map(m).set(v.id, found));
    }
  }

  private readMergedParam(): void {
    const id = this.route.snapshot.queryParamMap.get('justMerged')?.trim();
    if (!id) return;
    this.mergedName.set(this.all().find((v) => v.id === id)?.name ?? null);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { justMerged: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  private dormantDays(): number {
    return this.settings.state().variants.dormantThresholdDays;
  }

  private async run(action: () => Promise<unknown>): Promise<void> {
    if (this.busy()) return;
    this.working.set(true);
    try {
      await action();
    } catch (e) {
      this.errors.report(e);
    } finally {
      this.working.set(false);
    }
  }
}
