import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { handleCreateFolder, openFolderActionDialog } from '@core/folders/folder-crud';
import { FoldersService } from '@core/folders/folders.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { entitySlugSegment } from '@core/routing/entity-slug';
import { SettingsService } from '@core/settings/settings.service';
import { TagsService } from '@core/tags/tags.service';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { FolderActionDialogComponent } from '@shared/folder-action-dialog/folder-action-dialog.component';
import { FolderActionDialogController } from '@shared/folder-action-dialog/folder-action-dialog.controller';
import { FolderBreadcrumbComponent } from '@shared/folder-breadcrumb/folder-breadcrumb.component';
import { IconComponent } from '@shared/icon/icon.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';
import { FilterPanelComponent } from '@shared/ui/filter-panel.component';
import { PageHeaderComponent } from '@shared/ui/page-header.component';
import { SegmentedComponent } from '@shared/ui/segmented.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';
import { registerQuickAddShortcut } from '@shared/utils/quick-add-shortcut';
import { RowNavController } from '@shared/utils/row-nav.controller';

import { GoalCardsComponent } from '../components/goal-cards.component';
import { GoalPanelComponent } from '../components/goal-panel.component';
import { GoalSkyComponent } from '../components/goal-sky.component';
import type { Point } from '../models/goal-layout';
import { type GoalView, byDeadline, goalView } from '../models/goal-view';
import { GoalsService } from '../services/goals.service';
import { GoalWallActions } from './goal-wall.actions';
import { registerGoalsFoldersTutorial } from './goals-folders.tutorial';
import { type GoalViewMode, isPhone, readView, saveView } from './goals-wall.prefs';
import { registerGoalsTutorial } from './goals.tutorial';

// Room for the sky or the list with the panel at its side; below it the panel wraps.
const SIDE_BY_SIDE = 720;

const norm = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

@Component({
  selector: 'mc-goals-wall',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ConfirmDialogComponent,
    EmptyStateComponent,
    FilterPanelComponent,
    FolderActionDialogComponent,
    FolderBreadcrumbComponent,
    GoalCardsComponent,
    GoalPanelComponent,
    GoalSkyComponent,
    IconComponent,
    PageHeaderComponent,
    SegmentedComponent,
    TextFieldComponent,
  ],
  templateUrl: './goals-wall.container.html',
  styleUrl: './goals-wall.container.css',
})
export class GoalsWallContainer {
  private readonly goalsService = inject(GoalsService);
  private readonly tagsService = inject(TagsService);
  private readonly foldersService = inject(FoldersService);
  private readonly settings = inject(SettingsService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly i18n = inject(I18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly actions = new GoalWallActions();
  protected readonly folderDialog = new FolderActionDialogController();

  protected readonly draft = signal('');
  protected readonly query = signal('');
  protected readonly activeTagIds = signal<ReadonlySet<string>>(new Set());
  protected readonly hideCompleted = signal(false);
  protected readonly filtersOpen = signal(false);
  protected readonly viewMode = signal<GoalViewMode>(readView());
  protected readonly phone = isPhone();
  protected readonly wide = signal(true);
  protected readonly views = computed(() => [
    { value: 'sky', label: this.t('goals.view.sky') },
    { value: 'list', label: this.t('goals.view.list') },
  ]);

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  protected readonly folder = computed(() => this.params().get('folder') ?? '');
  protected readonly folders = this.goalsService.folders;
  // why: without folders the trail would only say "Raíz"; it stays inside the options
  //      until there is something to navigate.
  protected readonly showFolders = computed(
    () => this.filtersOpen() || this.folder() !== '' || this.folders().length > 0,
  );

  protected readonly usedTags = computed(() => {
    const used = new Set(this.goalsService.summaries().flatMap((s) => s.tags));
    return this.tagsService.tags().filter((t) => used.has(t.id));
  });
  protected readonly hasFilter = computed(
    () => this.query().trim() !== '' || this.activeTagIds().size > 0 || this.hideCompleted(),
  );

  protected readonly goals = computed<readonly GoalView[]>(() => {
    const clock = {
      now: new Date(),
      timezone: this.settings.timezone(),
      dormantDays: this.settings.state().goals.dormantThresholdDays,
    };
    return this.goalsService
      .summaries()
      .filter((s) => s.folder === this.folder())
      .sort(byDeadline)
      .map((s) => goalView(s, clock, (key, params) => this.i18n.t(key, params)));
  });
  protected readonly matching = computed(() => {
    const q = norm(this.query().trim());
    const tags = this.activeTagIds();
    return this.goals().filter(
      ({ goal }) =>
        norm(goal.title).includes(q) &&
        (tags.size === 0 || goal.tags.some((id) => tags.has(id))) &&
        !(this.hideCompleted() && goal.completed),
    );
  });
  protected readonly dimmed = computed(() => {
    const shown = new Set(this.matching().map((v) => v.goal.id));
    return new Set(this.goals().flatMap((v) => (shown.has(v.goal.id) ? [] : [v.goal.id])));
  });

  private readonly picked = signal<string | null>(null);
  protected readonly selected = computed(
    () => this.goals().find((v) => v.goal.id === this.picked()) ?? this.matching()[0] ?? null,
  );
  // why: a panel that wrapped under the whole list would open off-screen; there a goal
  //      opens its page instead.
  protected readonly showPanel = computed(() => this.wide() || this.viewMode() === 'sky');
  protected readonly today = computed(() =>
    new Date().toLocaleDateString('sv-SE', { timeZone: this.settings.timezone() }),
  );

  private readonly rowNav = new RowNavController(
    {
      rowIds: () => this.matching().map((v) => v.goal.id),
      onToggle: (id) => void this.actions.edit(id, (g) => ({ ...g, completed: !g.completed })),
      onOpen: (id) => this.open(id),
      onDelete: (id) => this.actions.remove(id),
    },
    {
      next: 'goals.shortcuts.next',
      prev: 'goals.shortcuts.prev',
      open: 'goals.shortcuts.open',
      toggle: 'goals.shortcuts.toggleCompleted',
      del: 'goals.shortcuts.delete',
    },
    'goals',
  );
  protected readonly cursor = this.rowNav.cursor;

  constructor() {
    registerGoalsTutorial();
    registerGoalsFoldersTutorial();
    registerQuickAddShortcut('goals');
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(this.rowNav.register());
    effect(() => {
      const id = this.cursor.focusedId();
      if (!id) return;
      this.picked.set(id);
      queueMicrotask(() =>
        this.host
          .querySelector(`[data-goal-id="${CSS.escape(id)}"]`)
          ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }),
      );
    });
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) this.wide.set(entry.contentRect.width - 56 >= SIDE_BY_SIDE);
    });
    observer.observe(this.host);
    destroyRef.onDestroy(() => observer.disconnect());
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected async onCreate(raw: string): Promise<void> {
    const id = await this.actions.create(raw, this.folder());
    if (!id) return;
    this.draft.set('');
    this.choose(id);
  }
  protected choose(id: string): void {
    if (this.showPanel()) this.picked.set(id);
    else this.open(id);
  }
  protected open(id: string): void {
    const title = this.goalsService.summaries().find((s) => s.id === id)?.title ?? '';
    void this.router.navigate(['/goals', entitySlugSegment(title, id)]);
  }
  protected onStep(goalId: string, stepId: string): void {
    void this.actions.edit(goalId, (g) => ({
      ...g,
      steps: g.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)),
    }));
  }
  protected onMoved(goalId: string, wallCenter: Point): void {
    void this.actions.edit(goalId, (g) => ({ ...g, wallCenter }));
  }

  protected setView(mode: string): void {
    this.viewMode.set(mode === 'list' ? 'list' : 'sky');
    saveView(this.viewMode());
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
    this.hideCompleted.set(false);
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
      'goal',
      this.foldersService,
      this.i18n,
      this.folderDialog,
      (e) => this.actions.report(e),
      this.folder(),
    );
  }
  protected onManageFolder(path: string): void {
    openFolderActionDialog(`goal:${path}`, this.foldersService, this.i18n, this.folderDialog, (e) =>
      this.actions.report(e),
    );
  }
}
