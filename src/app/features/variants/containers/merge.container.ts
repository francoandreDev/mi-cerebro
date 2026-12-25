// Brings changes from one variant (or from the copy fetched from GitHub) into
// another. Reads `from`, `into` or `incoming=remote&ref=` from the URL.

import type { OnInit } from '@angular/core';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { ErrorService } from '@core/errors/error.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { SettingsService } from '@core/settings/settings.service';
import { TagsService } from '@core/tags/tags.service';
import { changeKindOf, changeTitle, sortByKind } from '@core/versioning/change-summary';
import { MergeService } from '@core/versioning/merge.service';
import type {
  MergeChoice,
  MergeOutcome,
  MergePlan,
  MergeSelection,
} from '@core/versioning/merge.types';
import { readablePairs } from '@core/versioning/readable-diff';
import { RemoteService } from '@core/versioning/remote.service';
import { RestoreService } from '@core/versioning/restore.service';
import { VariantsService } from '@core/versioning/variants.service';
import type { Variant } from '@core/versioning/variants.types';
import { WorkspaceRefreshService } from '@core/fs/workspace-refresh.service';
import { IconComponent } from '@shared/icon/icon.component';
import { BackupHeaderComponent } from '@shared/ui/backup-header.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';
import { shortDate } from '@shared/utils/short-date';

import { MergeRowComponent, type MergeRow } from '../components/merge-row.component';
import { VariantChangesService } from '../services/variant-changes.service';
import { registerVariantsMergeTutorial } from './variants-merge.tutorial';

@Component({
  selector: 'mc-variants-merge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [VariantChangesService],
  imports: [BackupHeaderComponent, EmptyStateComponent, IconComponent, MergeRowComponent],
  templateUrl: './merge.container.html',
  styleUrl: './merge.container.css',
})
export class MergeContainer implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly variants = inject(VariantsService);
  private readonly merge = inject(MergeService);
  private readonly remote = inject(RemoteService);
  private readonly restore = inject(RestoreService);
  private readonly refresher = inject(WorkspaceRefreshService);
  private readonly changes = inject(VariantChangesService);
  private readonly tags = inject(TagsService);
  private readonly settings = inject(SettingsService);
  private readonly i18n = inject(I18nService);
  private readonly errors = inject(ErrorService);

  protected readonly fromId = signal('');
  protected readonly intoId = signal('');
  /** Set when the changes come from GitHub instead of another variant. */
  protected readonly remoteRef = signal<string | null>(null);
  protected readonly loading = signal(false);
  protected readonly applying = signal(false);
  protected readonly plan = signal<MergePlan | null>(null);
  protected readonly rows = signal<readonly MergeRow[]>([]);
  protected readonly outcome = signal<MergeOutcome | null>(null);
  protected readonly includeComments = signal(true);
  protected readonly includeDrafts = signal(true);
  private readonly choices = signal<ReadonlyMap<string, MergeChoice>>(new Map());
  private lastMergedFromId: string | null = null;

  protected readonly all = computed(() =>
    this.variants
      .file()
      .variants.filter((v) => !v.pendingDelete)
      .sort((a, b) => a.name.localeCompare(b.name)),
  );
  private readonly from = computed(() => this.find(this.fromId()));
  private readonly into = computed(() => this.find(this.intoId()));
  protected readonly intoName = computed(() => this.into()?.name ?? '');
  protected readonly fromName = computed(() => {
    const ref = this.remoteRef();
    return ref ? this.t('backup.merge.remote', { ref }) : (this.from()?.name ?? '');
  });
  protected readonly valid = computed(() => {
    const into = this.into();
    if (!into) return false;
    return !!this.remoteRef() || (!!this.from() && this.from()!.id !== into.id);
  });
  protected readonly taking = computed(
    () => this.rows().filter((r) => this.choiceFor(r) === 'from').length,
  );

  constructor() {
    registerVariantsMergeTutorial();
  }

  async ngOnInit(): Promise<void> {
    const params = this.route.snapshot.queryParamMap;
    this.intoId.set(params.get('into') ?? '');
    if (params.get('incoming') === 'remote') this.remoteRef.set(params.get('ref') || null);
    else this.fromId.set(params.get('from') ?? '');
    await this.loadPlan();
  }

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected choiceFor(row: MergeRow): MergeChoice {
    return this.choices().get(row.filepath) ?? 'into';
  }

  protected setChoice(row: MergeRow, choice: MergeChoice): void {
    this.choices.update((m) => new Map(m).set(row.filepath, choice));
  }

  // why: "traer todo" never deletes. What only exists on the receiving side is
  //      usually newer work, so removing it has to be a choice made row by row.
  protected chooseAll(choice: MergeChoice): void {
    this.choices.set(
      new Map(this.rows().map((r) => [r.filepath, r.status === 'only-in-into' ? 'into' : choice])),
    );
  }

  protected async pick(side: 'from' | 'into', id: string): Promise<void> {
    (side === 'from' ? this.fromId : this.intoId).set(id);
    await this.reload();
  }

  protected async swap(): Promise<void> {
    const from = this.fromId();
    this.fromId.set(this.intoId());
    this.intoId.set(from);
    await this.reload();
  }

  protected apply(): Promise<void> {
    return this.runApply(
      this.rows().map((r) => ({ filepath: r.filepath, choice: this.choiceFor(r) })),
    );
  }

  protected retryFailed(): Promise<void> {
    const failed = this.outcome()?.failedAt;
    return this.runApply(failed ? [{ filepath: failed.path, choice: 'from' }] : []);
  }

  protected skipAndContinue(): Promise<void> {
    const rest = this.outcome()?.remaining ?? [];
    return this.runApply(rest.map((filepath) => ({ filepath, choice: 'from' })));
  }

  protected titleOf(filepath: string): string {
    return (
      this.rows().find((r) => r.filepath === filepath)?.title ??
      changeTitle(filepath, null, this.translate)
    );
  }

  protected back(): void {
    const justMerged = this.lastMergedFromId;
    void this.router.navigate(['/variants'], justMerged ? { queryParams: { justMerged } } : {});
  }

  private async reload(): Promise<void> {
    this.outcome.set(null);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { from: this.fromId(), into: this.intoId() },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
    await this.loadPlan();
  }

  private async loadPlan(): Promise<void> {
    this.plan.set(null);
    this.rows.set([]);
    const into = this.into();
    if (!into || !this.valid()) return;
    const ref = this.remoteRef();
    this.loading.set(true);
    try {
      const plan = ref
        ? await this.merge.diffAgainstRemoteMain(into, ref)
        : await this.merge.diffMains(this.from()!, into);
      this.rows.set(await this.toRows(plan, into));
      this.plan.set(plan);
      this.chooseAll('from');
    } catch (e) {
      this.errors.report(e);
    } finally {
      this.loading.set(false);
    }
  }

  // why: `.mi-cerebro/` holds the registry of variants and local stats of each
  //      side. Bringing it over would break them, so it never reaches the list.
  private async toRows(plan: MergePlan, into: Variant): Promise<readonly MergeRow[]> {
    const ref = this.remoteRef();
    const [fromOid, intoOid] = await Promise.all([
      this.changes.tipOf(ref ? `refs/remotes/origin/${ref}` : this.from()!.refs.main),
      this.changes.tipOf(into.refs.main),
    ]);
    const context = {
      t: this.translate,
      tagName: (id: string) => this.tags.byId(id)?.['label'] ?? null,
      date: (v: string) => shortDate(v, 'when', new Date(), this.settings.timezone()),
    };
    const entries = plan.entries.filter((e) => changeKindOf(e.filepath) !== 'internal');
    const rows: MergeRow[] = [];
    for (const { filepath, status } of sortByKind(entries)) {
      const [theirs, ours] = await Promise.all([
        this.changes.readJson(fromOid, filepath),
        this.changes.readJson(intoOid, filepath),
      ]);
      rows.push({
        filepath,
        status,
        kind: changeKindOf(filepath),
        title: changeTitle(filepath, theirs ?? ours, this.translate),
        pairs: readablePairs(filepath, ours, theirs, context),
      });
    }
    return rows;
  }

  private async runApply(selections: readonly MergeSelection[]): Promise<void> {
    const plan = this.plan();
    const into = this.into();
    if (!plan || !into || this.applying()) return;
    if (!selections.some((s) => s.choice === 'from')) return;
    this.applying.set(true);
    try {
      // why: the merge ends up writing over the files in use; nothing is
      //      touched unless what is there now could be kept as a version.
      await this.restore.saveCurrent('pre-merge: snapshot antes de unir');
      const ref = this.remoteRef();
      const result = ref
        ? await this.merge.applyFromRemoteMainSelections(into, ref, selections)
        : await this.merge.apply(plan, selections, {
            comments: this.includeComments(),
            draft: this.includeDrafts(),
          });
      await this.bringToDisk(into, plan, result);
      if (!result.failedAt) {
        if (ref) this.remote.clearDivergence();
        else this.lastMergedFromId = this.fromId();
      }
      await this.loadPlan();
      this.outcome.set(result);
    } catch (e) {
      this.errors.report(e);
    } finally {
      this.applying.set(false);
    }
  }

  // why: MergeService only moves the receiving branch. When that branch is the
  //      one in use, the files on disk are still the old ones and the next
  //      automatic version would undo the merge, so they are written here.
  private async bringToDisk(into: Variant, plan: MergePlan, result: MergeOutcome): Promise<void> {
    if (into.id !== this.variants.file().activeId || result.applied.length === 0) return;
    const tip = await this.changes.tipOf(into.refs.main);
    if (!tip) return;
    await this.restore.restoreFiles(
      result.applied.map((filepath) => {
        const gone = plan.entries.find((e) => e.filepath === filepath)?.status === 'only-in-into';
        return { oid: gone ? null : tip, filepath };
      }),
    );
    await this.refresher.refreshAll();
  }

  private readonly translate = this.i18n.t.bind(this.i18n);

  private find(id: string): Variant | null {
    return this.variants.file().variants.find((v) => v.id === id) ?? null;
  }
}
