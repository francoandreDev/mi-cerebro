import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
} from '@angular/core';

import { ErrorService } from '@core/errors/error.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { TrashService } from '@core/trash/trash.service';
import type { TrashEntry, TrashKind } from '@core/trash/trash.types';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';
import { BackupHeaderComponent } from '@shared/ui/backup-header.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';

import { TrashDetailComponent, type TrashPreviewState } from '../components/trash-detail.component';
import { TrashRowComponent } from '../components/trash-row.component';
import { trashSummary } from '../utils/trash-summary.utils';
import { registerTrashTutorial } from './trash.tutorial';
import { TrashCoverUrlCache } from './trash-cover-url-cache';

const KINDS: readonly TrashKind[] = [
  'note',
  'task',
  'goal',
  'list',
  'writing',
  'book',
  'image',
  'file',
  'reminder',
  'track',
  'playlist',
];

const ALL = 'all';

const EMPTY_STATE: TrashPreviewState = { status: 'loading', preview: null, thumbUrls: [] };

const norm = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

@Component({
  selector: 'mc-trash',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    BackupHeaderComponent,
    ConfirmDialogComponent,
    EmptyStateComponent,
    MenuButtonComponent,
    TextFieldComponent,
    TrashDetailComponent,
    TrashRowComponent,
  ],
  templateUrl: './trash.container.html',
  styleUrl: './trash.container.css',
})
export class TrashContainer {
  private readonly trash = inject(TrashService);
  private readonly i18n = inject(I18nService);
  private readonly errors = inject(ErrorService);
  private readonly coverUrls = new TrashCoverUrlCache();

  protected readonly entries = this.trash.entries;
  protected readonly isEmpty = computed(() => this.entries().length === 0);
  protected readonly activeKind = signal<TrashKind | null>(null);
  protected readonly query = signal<string>('');
  protected readonly viewing = signal<TrashEntry | null>(null);
  protected readonly confirm = new ConfirmController();

  protected readonly kindOptions = computed<readonly MenuOption[]>(() => {
    const present = new Set(this.entries().map((e) => e.kind));
    const active = this.activeKind();
    return [
      { key: ALL, label: this.t('trash.filter.all'), checked: active === null },
      ...KINDS.filter((k) => present.has(k)).map((k) => ({
        key: k,
        label: this.t(`trash.kind.${k}` as TranslationKey),
        checked: active === k,
      })),
    ];
  });

  protected readonly filterLabel = computed(
    () =>
      this.kindOptions().find((o) => o.checked && o.key !== ALL)?.label ??
      this.t('trash.filter.aria'),
  );

  protected readonly visible = computed<readonly TrashEntry[]>(() => {
    const kind = this.activeKind();
    const q = norm(this.query().trim());
    let list = this.entries();
    if (kind) list = list.filter((e) => e.kind === kind);
    if (q) list = list.filter((e) => norm(e.title || '').includes(q));
    return list;
  });

  private readonly previewCache = signal<ReadonlyMap<string, TrashPreviewState>>(new Map());

  constructor() {
    registerTrashTutorial();
    void this.trash.refresh().catch((e: unknown) => this.errors.report(e));
    effect(() => {
      for (const entry of this.visible()) {
        if (!this.previewCache().has(this.entryKey(entry))) {
          void this.loadPreview(entry);
        }
      }
    });
    inject(DestroyRef).onDestroy(() => this.coverUrls.revokeAll());
  }

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected entryKey(entry: TrashEntry): string {
    return `${entry.parentPath.join('/')}/${entry.filename}`;
  }

  protected summary(entry: TrashEntry): string {
    return trashSummary(entry.kind, this.previewState(entry).preview, (k, p) => this.t(k, p));
  }

  protected entryTitle(entry: TrashEntry): string {
    return entry.title || this.t('trash.untitledTitle');
  }

  protected previewState(entry: TrashEntry): TrashPreviewState {
    return this.previewCache().get(this.entryKey(entry)) ?? EMPTY_STATE;
  }

  protected onSelectKind(key: string): void {
    this.activeKind.set(key === ALL ? null : (key as TrashKind));
  }

  protected clearFilters(): void {
    this.query.set('');
    this.activeKind.set(null);
  }

  protected async onRestore(entry: TrashEntry): Promise<void> {
    try {
      await this.trash.restore(entry);
      this.coverUrls.revoke(this.entryKey(entry));
      this.viewing.set(null);
      this.dropEmptyFilter();
    } catch (e) {
      this.errors.report(e);
    }
  }

  protected onPurge(entry: TrashEntry): void {
    const label = this.entryTitle(entry);
    // why: the detail lives in the top layer and would cover the confirmation.
    this.viewing.set(null);
    this.confirm.ask(
      {
        title: this.t('trash.confirm.purge.title'),
        message: this.t('trash.purgeConfirm').replace('{title}', label),
        confirmLabel: this.t('trash.confirm.purge.confirm'),
        cancelLabel: this.t('trash.confirm.cancel'),
        tone: 'danger',
      },
      async () => {
        try {
          await this.trash.purge(entry);
          this.coverUrls.revoke(this.entryKey(entry));
          this.dropEmptyFilter();
        } catch (e) {
          this.errors.report(e);
        }
      },
    );
  }

  protected onEmpty(): void {
    this.confirm.ask(
      {
        title: this.t('trash.confirm.empty.title'),
        message: this.t('trash.emptyConfirm'),
        confirmLabel: this.t('trash.confirm.empty.confirm'),
        cancelLabel: this.t('trash.confirm.cancel'),
        tone: 'danger',
      },
      async () => {
        try {
          await this.trash.empty();
        } catch (e) {
          this.errors.report(e);
        }
      },
    );
  }

  /** A filter whose last item just left would show an empty list with no visible reason. */
  private dropEmptyFilter(): void {
    const kind = this.activeKind();
    if (kind && !this.entries().some((e) => e.kind === kind)) this.activeKind.set(null);
  }

  private async loadPreview(entry: TrashEntry): Promise<void> {
    const key = this.entryKey(entry);
    this.setState(key, { status: 'loading', preview: null, thumbUrls: [] });
    try {
      const preview = await this.trash.loadPreview(entry);
      this.setState(
        key,
        preview
          ? { status: 'ready', preview, thumbUrls: [] }
          : { status: 'missing', preview: null, thumbUrls: [] },
      );
      if (preview && entry.kind === 'image') void this.loadCovers(entry);
    } catch (e) {
      this.errors.report(e);
      this.setState(key, { status: 'missing', preview: null, thumbUrls: [] });
    }
  }

  private async loadCovers(entry: TrashEntry): Promise<void> {
    const key = this.entryKey(entry);
    try {
      const blobs = await this.trash.loadGalleryCovers(entry);
      if (!this.previewCache().has(key)) return;
      const urls = this.coverUrls.set(key, blobs);
      this.setState(key, { ...this.previewState(entry), thumbUrls: urls });
    } catch (e) {
      this.errors.report(e);
    }
  }

  private setState(key: string, state: TrashPreviewState): void {
    this.previewCache.update((m) => {
      const next = new Map(m);
      next.set(key, state);
      return next;
    });
  }
}
