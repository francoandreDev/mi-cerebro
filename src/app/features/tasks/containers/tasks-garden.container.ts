import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  isDevMode,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';

import { handleCreateFolder, openFolderActionDialog } from '@core/folders/folder-crud';
import { FoldersService } from '@core/folders/folders.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { entitySlugSegment } from '@core/routing/entity-slug';
import { SettingsService } from '@core/settings/settings.service';
import type { Tag } from '@core/tags/tag.types';
import { TagsService } from '@core/tags/tags.service';
import { resolveTagColor } from '@core/theme/theme-palette';
import { ThemeService } from '@core/theme/theme.service';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { FolderActionDialogComponent } from '@shared/folder-action-dialog/folder-action-dialog.component';
import { FolderActionDialogController } from '@shared/folder-action-dialog/folder-action-dialog.controller';
import { FolderBreadcrumbComponent } from '@shared/folder-breadcrumb/folder-breadcrumb.component';
import { FilterPanelComponent } from '@shared/ui/filter-panel.component';
import { PageHeaderComponent } from '@shared/ui/page-header.component';
import { SegmentedComponent } from '@shared/ui/segmented.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';
import { createDndController } from '@shared/utils/dnd-controller';
import { registerQuickAddShortcut } from '@shared/utils/quick-add-shortcut';
import { RowNavController } from '@shared/utils/row-nav.controller';
import { shortDate } from '@shared/utils/short-date';

import { PlantCardComponent } from '../components/plant-card.component';
import { PLANT_GLYPHS } from '../components/plant-glyphs';
import { PlanterComponent } from '../components/planter.component';
import type { TaskSummary } from '../models/task.types';
import {
  type Bucket,
  type BucketedTask,
  bucketTasks,
  isoDay,
  sortByDue,
  taskAbove,
} from '../services/task-buckets';
import { TasksService } from '../services/tasks.service';
import { flyToSoil } from './fly-to-soil';
import { TaskBoardActions } from './task-board.actions';
import { registerTasksFoldersTutorial } from './tasks-folders.tutorial';
import { type TaskViewMode, readNight, readView, saveNight, saveView } from './tasks-garden.prefs';
import { registerTasksPatioTutorial } from './tasks-patio.tutorial';
import { registerTasksTutorial } from './tasks.tutorial';

const BUCKETS: readonly Bucket[] = ['today', 'week', 'backlog'];
const WILT_THRESHOLD_DAYS = 3;
const PAGE_SIZE = 24;

const norm = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

@Component({
  selector: 'mc-tasks-garden',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ConfirmDialogComponent,
    FilterPanelComponent,
    FolderActionDialogComponent,
    FolderBreadcrumbComponent,
    PageHeaderComponent,
    PlantCardComponent,
    PlanterComponent,
    RouterLink,
    SegmentedComponent,
    TextFieldComponent,
  ],
  templateUrl: './tasks-garden.container.html',
  styleUrl: './tasks-garden.container.css',
})
export class TasksGardenContainer {
  private readonly tasksService = inject(TasksService);
  private readonly tagsService = inject(TagsService);
  private readonly foldersService = inject(FoldersService);
  private readonly settings = inject(SettingsService);
  private readonly theme = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly i18n = inject(I18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly actions = new TaskBoardActions();
  protected readonly folderDialog = new FolderActionDialogController();
  protected readonly dnd = createDndController<Bucket>();
  protected readonly pageSize = PAGE_SIZE;
  protected readonly devMode = isDevMode();
  protected readonly flower = this.glyph('bloom');
  protected readonly legend = (['bloom', 'wilted', 'tree'] as const).map((key) => ({
    label: `tasks.garden.legend.${key}` as const,
    glyph: this.glyph(key),
  }));

  protected readonly draft = signal('');
  protected readonly query = signal('');
  protected readonly activeTagIds = signal<ReadonlySet<string>>(new Set());
  protected readonly filtersOpen = signal(false);
  protected readonly night = signal(readNight());
  protected readonly viewMode = signal<TaskViewMode>(readView());
  protected readonly laterLimit = signal(PAGE_SIZE);
  protected readonly views = computed(() => [
    { value: 'garden', label: this.t('tasks.view.garden') },
    { value: 'list', label: this.t('tasks.view.list') },
  ]);

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  protected readonly folder = computed(() => this.params().get('folder') ?? '');
  protected readonly folders = this.tasksService.folders;
  // why: without folders the trail would only say "Raíz"; it stays inside "Filtrar"
  //      until there is something to navigate.
  protected readonly showFolders = computed(
    () => this.filtersOpen() || this.folder() !== '' || this.folders().length > 0,
  );

  protected readonly usedTags = computed(() => {
    const used = new Set(this.tasksService.summaries().flatMap((s) => s.tags));
    return this.tagsService.tags().filter((t) => used.has(t.id));
  });
  protected readonly hasFilter = computed(
    () => this.query().trim() !== '' || this.activeTagIds().size > 0,
  );

  private readonly pending = computed(() =>
    this.tasksService.summaries().filter((s) => s.folder === this.folder() && !s.done),
  );
  protected readonly total = computed(() => this.pending().length);

  protected readonly columns = computed(() => {
    const q = norm(this.query().trim());
    const tags = this.activeTagIds();
    const matches = this.pending().filter(
      (s) => norm(s.title).includes(q) && (tags.size === 0 || s.tags.some((id) => tags.has(id))),
    );
    const buckets = bucketTasks(matches, new Date(), this.settings.timezone());
    return BUCKETS.map((bucket) => {
      const all = sortByDue(buckets[bucket]);
      const items = bucket === 'backlog' ? all.slice(0, this.laterLimit()) : all;
      return {
        bucket,
        title: this.t(`tasks.board.bucket.${bucket}.title`),
        empty: this.t(this.hasFilter() ? 'tasks.board.noMatch' : `tasks.garden.empty.${bucket}`),
        total: all.length,
        items,
        hidden: all.length - items.length,
      };
    });
  });
  protected readonly rowIds = computed(() =>
    this.columns().flatMap((c) => c.items.map((e) => e.summary.id)),
  );

  // why: tasks don't record when they were done; the last save is the closest thing,
  //      the same stand-in the patio uses to group by month.
  private readonly harvestedToday = computed(() => {
    const tz = this.settings.timezone();
    const today = isoDay(new Date(), tz);
    return this.tasksService
      .summaries()
      .filter((s) => s.done && isoDay(new Date(s.updatedAt), tz) === today)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  });
  protected readonly harvestColor = computed(() => {
    const last = this.harvestedToday()[0];
    return last ? this.colorOf(this.tagOf(last)) : '';
  });
  protected readonly harvestedLabel = computed(() => {
    const n = this.harvestedToday().length;
    if (n === 0) return this.t('tasks.garden.harvested.none');
    return this.i18n.t(n === 1 ? 'tasks.garden.harvested.one' : 'tasks.garden.harvested.many', {
      n,
    });
  });

  private readonly rowNav = new RowNavController(
    {
      rowIds: () => this.rowIds(),
      onToggle: (id) => this.onHarvest(id),
      onOpen: (id) => this.onOpen(id),
      onDelete: (id) => this.actions.remove(id),
    },
    {
      next: 'tasks.shortcuts.next',
      prev: 'tasks.shortcuts.prev',
      open: 'tasks.shortcuts.open',
      toggle: 'tasks.shortcuts.harvest',
      del: 'tasks.shortcuts.delete',
    },
    'tasks',
  );
  protected readonly cursor = this.rowNav.cursor;

  constructor() {
    registerTasksTutorial();
    registerTasksPatioTutorial();
    registerTasksFoldersTutorial();
    registerQuickAddShortcut('tasks');
    inject(DestroyRef).onDestroy(this.rowNav.register());
    effect(() => {
      const id = this.cursor.focusedId();
      if (!id) return;
      queueMicrotask(() =>
        this.host.nativeElement
          .querySelector(`[data-task-id="${CSS.escape(id)}"]`)
          ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }),
      );
    });
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected titleOf(s: TaskSummary): string {
    return s.title || this.t('tasks.untitledTitle');
  }
  protected dueOf(entry: BucketedTask): string {
    const due = entry.summary.dueDates[0];
    if (!due) return '';
    const mode = entry.overdue ? 'left' : 'day';
    return shortDate(due.slice(0, 10), mode, new Date(), this.settings.timezone());
  }
  protected tagOf(s: TaskSummary): Tag | null {
    return this.tagsService.tags().find((t) => t.id === s.tags[0]) ?? null;
  }
  protected colorOf(tag: Tag | null): string {
    return tag ? resolveTagColor(this.theme.resolved(), tag) : '';
  }
  protected wiltDaysOf(s: TaskSummary): number {
    if (!s.enteredHoyAt) return 0;
    const days = Math.floor((Date.now() - Date.parse(s.enteredHoyAt)) / 86_400_000);
    return days > WILT_THRESHOLD_DAYS ? days : 0;
  }
  protected canWater(items: readonly BucketedTask[], id: string): boolean {
    return taskAbove(items, id) !== null;
  }

  protected async onCreate(raw: string): Promise<void> {
    if (await this.actions.create(raw, this.folder())) this.draft.set('');
  }
  protected onOpen(id: string): void {
    const title = this.tasksService.summaries().find((s) => s.id === id)?.title ?? '';
    void this.router.navigate(['/tasks', entitySlugSegment(title, id)]);
  }
  protected onHarvest(id: string): void {
    flyToSoil(this.host.nativeElement, id);
    void this.actions.harvest(id);
  }
  protected onWater(items: readonly BucketedTask[], id: string): void {
    const above = taskAbove(items, id);
    if (above) void this.actions.water(id, above, taskAbove(items, above.summary.id));
  }
  protected onDrop(bucket: Bucket): void {
    const drop = this.dnd.onDrop(bucket);
    const from = this.columns().find((c) => c.items.some((e) => e.summary.id === drop?.id));
    // why: dropping a card back on its own column must not rewrite its due date.
    if (drop && from?.bucket !== bucket) void this.actions.transplant(drop.id, bucket);
  }

  protected setView(mode: string): void {
    this.viewMode.set(mode === 'list' ? 'list' : 'garden');
    saveView(this.viewMode());
  }
  protected toggleNight(): void {
    this.night.update((on) => !on);
    saveNight(this.night());
  }
  protected toggleTag(id: string): void {
    this.activeTagIds.update((set) => {
      const next = new Set(set);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }
  protected clearFilters(): void {
    this.query.set('');
    this.activeTagIds.set(new Set());
  }
  protected showMore(): void {
    this.laterLimit.update((n) => n + PAGE_SIZE);
  }
  protected onDevAge(): void {
    const id = this.rowIds()[0];
    if (id) void this.actions.devAge(id);
  }

  protected onFolderNavigate(path: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { folder: path || null },
      queryParamsHandling: 'merge',
    });
  }
  protected onCreateFolder(): void {
    handleCreateFolder(
      'task',
      this.foldersService,
      this.i18n,
      this.folderDialog,
      (e) => this.actions.report(e),
      this.folder(),
    );
  }
  protected onManageFolder(path: string): void {
    openFolderActionDialog(`task:${path}`, this.foldersService, this.i18n, this.folderDialog, (e) =>
      this.actions.report(e),
    );
  }

  private glyph(key: keyof typeof PLANT_GLYPHS): SafeHtml {
    return inject(DomSanitizer).bypassSecurityTrustHtml(PLANT_GLYPHS[key]);
  }
}
