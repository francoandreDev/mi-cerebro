import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs/operators';

import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { ErrorService } from '@core/errors/error.service';
import { FoldersService } from '@core/folders/folders.service';
import { WorkspaceRefreshService } from '@core/fs/workspace-refresh.service';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey, TranslationParams } from '@core/i18n/i18n.types';
import { CreationIntentService } from '@core/intents/creation-intent.service';
import { QuickCaptureService } from '@core/intents/quick-capture.service';
import { CommandPaletteService } from '@core/search/command-palette.service';
import { SearchFamilyPrimingService } from '@core/search/search-family-priming.service';
import type { EntityKind } from '@core/search/search.types';
import { TagsService } from '@core/tags/tags.service';
import { TutorialService } from '@core/tutorials/tutorial.service';
import { SwitchVariantService } from '@core/versioning/switch-variant.service';
import { VariantsService } from '@core/versioning/variants.service';
import { BooksService } from '@features/books/services/books.service';
import { FilesService } from '@features/files/services/files.service';
import { GoalsService } from '@features/goals/services/goals.service';
import { GalleriesService } from '@features/images/services/galleries.service';
import { ListsService } from '@features/lists/services/lists.service';
import { MusicLibraryService } from '@features/music/services/music-library.service';
import { PlaylistsService } from '@features/music/services/playlists.service';
import { NotesService } from '@features/notes/services/notes.service';
import { RemindersService } from '@features/reminders/services/reminders.service';
import { TasksService } from '@features/tasks/services/tasks.service';
import { WritingsService } from '@features/writings/services/writings.service';
import { IconComponent } from '@shared/icon/icon.component';

import { CreateSheetComponent } from '../components/create-sheet.component';
import { MobileNavComponent, type MobileNavKey } from '../components/mobile-nav.component';
import { PageHelpControlComponent } from '../components/page-help-control.component';
import { RemoteStatusDotComponent } from '../components/remote-status-dot.component';
import { VariantSwitcherComponent } from '../components/variant-switcher.component';
import { BackupStatusService } from './backup-status.service';
import { canCreateEntity, createEntity } from './create-entity';
import {
  CREATE_OPTIONS,
  NAV_BACKUP,
  NAV_GROUPS,
  NAV_SETTINGS,
  navKeyForUrl,
  type NavItem,
} from './nav-items';

const MOBILE_ROUTES: Partial<Record<MobileNavKey, string>> = {
  today: '/',
  notes: '/notes',
  tasks: '/tasks',
};

// why: these tutorial anchors live in the rail, which on phones is a closed sheet.
const RAIL_ANCHORS: readonly string[] = [
  '[data-tutorial="command-palette-open"]',
  '[data-tutorial="settings-rail-icon"]',
];
const PHONE_QUERY = '(max-width: 640px)';

@Component({
  selector: 'mc-workspace-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CreateSheetComponent,
    IconComponent,
    MobileNavComponent,
    NgTemplateOutlet,
    PageHelpControlComponent,
    RemoteStatusDotComponent,
    VariantSwitcherComponent,
  ],
  templateUrl: './workspace-sidebar.container.html',
  styleUrl: './workspace-sidebar.container.css',
  host: {
    '[class.rail-open]': "panel() === 'more'",
    '(keydown.escape)': 'onEscape($event)',
  },
})
export class WorkspaceSidebarContainer {
  private readonly notesService = inject(NotesService);
  private readonly tasksService = inject(TasksService);
  private readonly goalsService = inject(GoalsService);
  private readonly listsService = inject(ListsService);
  private readonly writingsService = inject(WritingsService);
  private readonly booksService = inject(BooksService);
  private readonly galleriesService = inject(GalleriesService);
  private readonly filesService = inject(FilesService);
  private readonly remindersService = inject(RemindersService);
  private readonly variantsService = inject(VariantsService);
  private readonly switchVariantService = inject(SwitchVariantService);
  private readonly searchPriming = inject(SearchFamilyPrimingService);
  private readonly workspaceRefresh = inject(WorkspaceRefreshService);
  private readonly workspace = inject(WorkspaceService);
  private readonly router = inject(Router);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);
  private readonly palette = inject(CommandPaletteService);
  private readonly quickCapture = inject(QuickCaptureService);
  private readonly creationIntent = inject(CreationIntentService);
  private readonly tutorials = inject(TutorialService);
  protected readonly backupStatus = inject(BackupStatusService);
  // why: not used by the template — the test and screenshot tools seed data
  //      through this component's services (window.ng), so they stay reachable.
  protected readonly musicLibrary = inject(MusicLibraryService);
  protected readonly playlistsService = inject(PlaylistsService);
  protected readonly foldersService = inject(FoldersService);
  protected readonly tagsService = inject(TagsService);

  protected readonly groups = NAV_GROUPS;
  protected readonly backup = NAV_BACKUP;
  protected readonly settings = NAV_SETTINGS;
  protected readonly createOptions = CREATE_OPTIONS;

  protected readonly isReady = this.workspace.isReady;
  protected readonly remindersOverdueCount = this.remindersService.overdueCount;
  protected readonly switchingState = this.switchVariantService.switching;

  /** Mobile only: which sheet is open above the bottom bar. */
  protected readonly panel = signal<'more' | 'create' | null>(null);
  private readonly rail = viewChild<ElementRef<HTMLElement>>('railMenu');
  private readonly mobileNav = viewChild<unknown, ElementRef<HTMLElement>>('mobileNav', {
    read: ElementRef,
  });

  // why: router.url is a getter, not a signal — a computed reading it would
  //      never notice a navigation.
  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );
  protected readonly activeKey = computed(() => navKeyForUrl(this.currentUrl()));
  protected readonly mobileActive = computed<MobileNavKey>(() => {
    const key = this.activeKey();
    return key === 'today' || key === 'notes' || key === 'tasks' ? key : 'more';
  });

  protected readonly variants = computed(() =>
    this.variantsService.file().variants.filter((v) => !v.pendingDelete),
  );
  protected readonly activeVariantId = computed(() => this.variantsService.file().activeId);

  private lastCreationAt = 0;
  private openedByTutorial = false;

  constructor() {
    void this.loadWorkspace();
    effect(() => {
      const request = this.creationIntent.requestedCreate();
      if (!request || request.requestedAt <= this.lastCreationAt) return;
      this.lastCreationAt = request.requestedAt;
      if (canCreateEntity(request.kind)) untracked(() => void this.create(request.kind));
    });
    // why: in a short window the sections scroll, and the current one may be out of view.
    afterRenderEffect(() => {
      this.activeKey();
      this.rail()?.nativeElement.querySelector('.active')?.scrollIntoView({ block: 'nearest' });
    });
    effect(() => {
      const anchor = this.tutorials.currentStep()?.anchorSelector;
      untracked(() => this.revealForTutorial(anchor));
    });
  }

  protected t(key: TranslationKey, params?: TranslationParams): string {
    return this.i18n.t(key, params);
  }

  protected overdueLabel(count: number): string {
    return count === 1
      ? this.t('shell.nav.overdue.one')
      : this.t('shell.nav.overdue', { count: count });
  }

  protected goTo(item: NavItem): void {
    this.panel.set(null);
    void this.router.navigateByUrl(item.route);
  }

  protected openPalette(): void {
    this.panel.set(null);
    this.palette.show();
  }

  protected onMobilePick(key: MobileNavKey): void {
    if (key === 'more' || key === 'create') {
      const next = this.panel() === key ? null : key;
      this.panel.set(next);
      if (next) setTimeout(() => this.focusPanel());
      return;
    }
    this.panel.set(null);
    void this.router.navigateByUrl(MOBILE_ROUTES[key] ?? '/');
  }

  protected closePanel(): void {
    this.panel.set(null);
  }

  protected onEscape(event: Event): void {
    const open = this.panel();
    if (!open) return;
    event.preventDefault();
    this.panel.set(null);
    this.mobileNav()?.nativeElement.querySelector<HTMLElement>(`[data-tab="${open}"]`)?.focus();
  }

  protected async onCreate(kind: EntityKind): Promise<void> {
    this.panel.set(null);
    if (canCreateEntity(kind)) {
      await this.create(kind);
      return;
    }
    // why: reminders are typed in the field of their own page, which listens to
    //      this same request — it has to be mounted before the request is sent.
    await this.router.navigateByUrl('/reminders');
    this.creationIntent.request(kind);
  }

  protected onCapture(): void {
    this.panel.set(null);
    this.quickCapture.openDialog();
  }

  protected manageVariants(): void {
    this.panel.set(null);
    void this.router.navigateByUrl('/variants');
  }

  protected async onSwitchVariant(id: string): Promise<void> {
    this.panel.set(null);
    try {
      await this.switchVariantService.switchTo(id);
    } catch (e: unknown) {
      this.errors.report(e);
    }
  }

  private revealForTutorial(anchor: string | undefined): void {
    if (anchor && RAIL_ANCHORS.includes(anchor)) {
      if (!matchMedia(PHONE_QUERY).matches) return;
      this.openedByTutorial = true;
      this.panel.set('more');
      return;
    }
    if (!this.openedByTutorial) return;
    this.openedByTutorial = false;
    this.panel.set(null);
  }

  private async loadWorkspace(): Promise<void> {
    try {
      await this.workspaceRefresh.ensureReady();
      await this.variantsService.refresh();
      await this.searchPriming.primeActiveFamily();
    } catch (e: unknown) {
      this.errors.report(e);
    }
  }

  private async create(kind: EntityKind): Promise<void> {
    try {
      await this.workspace.ensureWritable();
      const commands = await createEntity(kind, {
        notes: this.notesService,
        tasks: this.tasksService,
        goals: this.goalsService,
        lists: this.listsService,
        writings: this.writingsService,
        books: this.booksService,
        galleries: this.galleriesService,
        files: this.filesService,
      });
      if (commands) await this.router.navigate([...commands]);
    } catch (e) {
      this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
    }
  }

  private focusPanel(): void {
    const sheet =
      this.panel() === 'more'
        ? this.rail()?.nativeElement
        : document.querySelector<HTMLElement>('mc-create-sheet');
    sheet?.querySelector<HTMLElement>('button')?.focus();
  }
}
