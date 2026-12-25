import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { AutosaveService } from '@core/autosave/autosave.service';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { FolderActionsController } from '@core/folders/folder-actions.controller';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { entitySlugSegment } from '@core/routing/entity-slug';
import { TagsService } from '@core/tags/tags.service';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { FolderActionDialogComponent } from '@shared/folder-action-dialog/folder-action-dialog.component';
import { FolderBreadcrumbComponent } from '@shared/folder-breadcrumb/folder-breadcrumb.component';
import { IconComponent } from '@shared/icon/icon.component';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';
import { TagChipComponent } from '@shared/tags/tag-chip.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';
import { PageHeaderComponent } from '@shared/ui/page-header.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';
import { registerQuickAddShortcut } from '@shared/utils/quick-add-shortcut';

import { ContinueWritingCardComponent } from '../components/continue-writing-card.component';
import { WritingsCollectionComponent } from '../components/writings-collection.component';
import { WRITING_KIND, type WritingSummary } from '../models/writing.types';
import {
  filterWritings,
  groupByFolder,
  inFolder,
  sortWritings,
  type WritingGroup,
  type WritingSort,
  type WritingView,
} from '../services/writing-library';
import { WritingsService } from '../services/writings.service';
import { registerWritingsLibraryTutorial } from './writings-library.tutorial';
import { registerWritingsTutorial } from './writings.tutorial';

const VIEW_KEY = 'mc:writings:viewMode';
const GROUPING_KEY = 'mc:writings:grouping';
const VIEWS: readonly WritingView[] = ['table', 'shelf', 'list'];
const SORTS: readonly WritingSort[] = ['updated', 'title', 'wordCount'];

@Component({
  selector: 'mc-writings-shelf',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ConfirmDialogComponent,
    ContinueWritingCardComponent,
    EmptyStateComponent,
    FolderActionDialogComponent,
    FolderBreadcrumbComponent,
    IconComponent,
    MenuButtonComponent,
    PageHeaderComponent,
    TagChipComponent,
    TextFieldComponent,
    WritingsCollectionComponent,
  ],
  templateUrl: './writings-shelf.container.html',
  styleUrl: './writings-shelf.container.css',
})
export class WritingsShelfContainer {
  private readonly writingsService = inject(WritingsService);
  private readonly autosave = inject(AutosaveService);
  private readonly workspace = inject(WorkspaceService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);
  private readonly injector = inject(Injector);
  private readonly searchField = viewChild<TextFieldComponent>('search');

  protected readonly tags = inject(TagsService).tags;
  protected readonly confirm = new ConfirmController();
  protected readonly folders = new FolderActionsController(WRITING_KIND);
  protected readonly summaries = this.writingsService.summaries;
  protected readonly allFolders = this.writingsService.folders;
  protected readonly draft = signal('');
  protected readonly query = signal('');
  protected readonly searchOpen = signal(false);
  protected readonly activeTagIds = signal<ReadonlySet<string>>(new Set());
  protected readonly view = signal<WritingView>(
    VIEWS.find((v) => v === readPref(VIEW_KEY)) ?? 'table',
  );
  private readonly sort = signal<WritingSort>('updated');
  private readonly grouped = signal(readPref(GROUPING_KEY) === '1');
  private readonly creating = signal(false);

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  protected readonly currentFolder = computed(() => this.params().get('folder') ?? '');
  protected readonly availableTags = computed(() => {
    const used = new Set(this.summaries().flatMap((s) => s.tags));
    return this.tags().filter((t) => used.has(t.id));
  });
  // why: grouping by folder only says something when the folders inside this one count.
  protected readonly scoped = computed(() =>
    inFolder(this.summaries(), this.currentFolder(), this.grouped()),
  );
  protected readonly matching = computed(() =>
    filterWritings(this.scoped(), { query: this.query(), tagIds: this.activeTagIds() }),
  );
  private readonly filtering = computed(
    () => this.query().trim() !== '' || this.activeTagIds().size > 0,
  );
  // why: while searching, every match belongs in the results, the latest one included.
  protected readonly latest = computed(() =>
    this.filtering() ? undefined : sortWritings(this.scoped(), 'updated')[0],
  );
  protected readonly groups = computed<readonly WritingGroup[]>(() => {
    const rest = this.matching().filter((w) => w !== this.latest());
    const items = sortWritings(rest, this.sort());
    if (items.length === 0) return [];
    return this.grouped()
      ? groupByFolder(items, this.t('writings.shelf.group.untitled'))
      : [{ key: '', label: '', items }];
  });
  protected readonly moreOptions = computed<readonly MenuOption[]>(() => [
    ...VIEWS.map((v) => ({
      key: `view:${v}`,
      label: this.t(`writings.shelf.view.${v}`),
      checked: this.view() === v,
    })),
    ...SORTS.map((s, i) => ({
      key: `sort:${s}`,
      label: this.t(`writings.shelf.sort.${s}`),
      checked: this.sort() === s,
      separator: i === 0,
    })),
    {
      key: 'group',
      label: this.t('writings.shelf.group.toggle'),
      checked: this.grouped(),
      separator: true,
    },
    { key: 'folder', label: this.t('writings.shelf.newFolder'), icon: 'folder-plus' },
  ]);

  constructor() {
    registerWritingsTutorial();
    registerQuickAddShortcut('writings');
    registerWritingsLibraryTutorial();
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected onMore(key: string): void {
    const view = VIEWS.find((v) => key === `view:${v}`);
    const sort = SORTS.find((s) => key === `sort:${s}`);
    if (view) {
      this.view.set(view);
      writePref(VIEW_KEY, view);
    } else if (sort) {
      this.sort.set(sort);
    } else if (key === 'group') {
      this.grouped.update((v) => !v);
      writePref(GROUPING_KEY, this.grouped() ? '1' : '0');
    } else {
      this.folders.create(this.currentFolder());
    }
  }

  protected onOpen(writing: Pick<WritingSummary, 'id' | 'title'>): void {
    void this.router.navigate(['/writings', entitySlugSegment(writing.title, writing.id)]);
  }

  protected onToggleSearch(): void {
    this.searchOpen.update((open) => !open);
    if (!this.searchOpen()) return this.onClearFilters();
    afterNextRender(() => this.searchField()?.focus(), { injector: this.injector });
  }

  protected onToggleTag(id: string): void {
    this.activeTagIds.update((set) => {
      const next = new Set(set);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  protected onClearFilters(): void {
    this.query.set('');
    this.activeTagIds.set(new Set());
  }

  protected async onCreate(title: string): Promise<void> {
    if (this.creating()) return;
    this.creating.set(true);
    try {
      await this.workspace.ensureWritable();
      const writing = await this.writingsService.create(title.trim(), this.currentFolder());
      this.draft.set('');
      this.onOpen(writing);
    } catch (e) {
      this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
    } finally {
      this.creating.set(false);
    }
  }

  protected onDelete(writing: WritingSummary): void {
    const title = writing.title || this.t('writings.untitledTitle');
    this.confirm.ask(
      {
        title: this.t('writings.confirm.delete.title'),
        message: this.i18n.t('writings.deleteConfirm', { title }),
        confirmLabel: this.t('writings.confirm.delete.confirm'),
        cancelLabel: this.t('writings.confirm.cancel'),
        tone: 'danger',
      },
      async () => {
        try {
          await this.writingsService.deleteToTrash(writing.id);
          await this.autosave.clear(writing.id);
        } catch (e) {
          this.errors.report(e);
        }
      },
    );
  }

  protected onFolderNavigate(path: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { folder: path || null },
      queryParamsHandling: 'merge',
    });
  }
}

// why: private mode can block localStorage; preferences are a convenience, never a crash.
const readPref = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writePref = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* kept for this visit only */
  }
};
