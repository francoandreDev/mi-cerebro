import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { ContinuityService } from '@core/continuity/continuity.service';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { FolderActionsController } from '@core/folders/folder-actions.controller';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { entitySlugSegment, extractEntityId } from '@core/routing/entity-slug';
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
import { mediaQuery } from '@shared/utils/media-query';
import { registerQuickAddShortcut } from '@shared/utils/quick-add-shortcut';

import { NoteRowComponent } from '../components/note-row.component';
import { NoteSidePaneComponent } from '../components/note-side-pane.component';
import type { NoteSummary } from '../models/note.types';
import { NoteSavesService } from '../services/note-saves.service';
import { NotesService } from '../services/notes.service';
import { confirmNoteDelete } from './confirm-note-delete';
import { NoteEditSession } from './note-edit-session';
import { NoteLockBannerContainer } from './note-lock-banner.container';
import { registerNotesFoldersTutorial } from './notes-folders.tutorial';
import { registerNotesTutorial } from './notes.tutorial';

const COMPACT_KEY = 'mc.notes.wall.compact';
const PAGE_SIZE = 50;

const readCompact = (): boolean => {
  try {
    return localStorage.getItem(COMPACT_KEY) === '1';
  } catch {
    return false;
  }
};

const norm = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

@Component({
  selector: 'mc-notes-wall',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ConfirmDialogComponent,
    EmptyStateComponent,
    FolderActionDialogComponent,
    FolderBreadcrumbComponent,
    IconComponent,
    MenuButtonComponent,
    NoteLockBannerContainer,
    NoteRowComponent,
    NoteSidePaneComponent,
    PageHeaderComponent,
    TagChipComponent,
    TextFieldComponent,
  ],
  templateUrl: './notes-wall.container.html',
  styleUrl: './notes-wall.container.css',
})
export class NotesWallContainer {
  private readonly notesService = inject(NotesService);
  private readonly saves = inject(NoteSavesService);
  private readonly workspace = inject(WorkspaceService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);
  private readonly injector = inject(Injector);
  private readonly searchField = viewChild<TextFieldComponent>('search');

  protected readonly tags = inject(TagsService).tags;
  protected readonly session = new NoteEditSession(true);
  protected readonly confirm = new ConfirmController();
  protected readonly folders = new FolderActionsController('note');
  protected readonly wide = mediaQuery('(min-width: 900px)');
  protected readonly summaries = this.notesService.summaries;
  protected readonly allFolders = this.notesService.folders;
  protected readonly draft = signal('');
  protected readonly creating = signal(false);
  protected readonly query = signal('');
  protected readonly searchOpen = signal(false);
  protected readonly tagsOpen = signal(false);
  protected readonly activeTagIds = signal<ReadonlySet<string>>(new Set());
  protected readonly compact = signal(readCompact());
  private readonly limit = signal(PAGE_SIZE);
  // why: coming back from a note, the list keeps pointing at it.
  private readonly pickedId = signal(
    extractEntityId(inject(ContinuityService).getPreviousRoute()?.split(/[/?]/)[2] ?? ''),
  );

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  protected readonly currentFolder = computed(() => this.params().get('folder') ?? '');
  protected readonly availableTags = computed(() => {
    const used = new Set(this.summaries().flatMap((s) => s.tags));
    return this.tags().filter((t) => used.has(t.id));
  });
  protected readonly visible = computed<readonly NoteSummary[]>(() => {
    const q = norm(this.query().trim());
    const tagSet = this.activeTagIds();
    return this.summaries()
      .filter((n) => n.folder === this.currentFolder())
      .filter((n) => tagSet.size === 0 || n.tags.some((id) => tagSet.has(id)))
      .filter((n) => !q || norm(`${n.title} ${n.preview}`).includes(q))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  });
  protected readonly shown = computed(() => this.visible().slice(0, this.limit()));
  protected readonly hiddenCount = computed(() =>
    Math.max(0, this.visible().length - this.limit()),
  );
  protected readonly hasFilter = computed(
    () => this.query().trim() !== '' || this.activeTagIds().size > 0,
  );
  protected readonly currentId = computed(() => {
    const picked = this.pickedId();
    return (this.visible().find((n) => n.id === picked) ?? this.visible()[0])?.id ?? null;
  });
  protected readonly moreOptions = computed<readonly MenuOption[]>(() => [
    { key: 'folder', label: this.t('notes.wall.newFolder'), icon: 'folder-plus' },
    {
      key: 'compact',
      label: this.t('notes.wall.density.toCompact'),
      icon: 'rows',
      checked: this.compact(),
    },
  ]);

  constructor() {
    registerNotesTutorial();
    registerQuickAddShortcut('notes');
    registerNotesFoldersTutorial();
    effect(() => {
      const id = this.wide() ? this.currentId() : null;
      untracked(() => {
        if (id === null) this.session.clear();
        else if (this.session.active()?.id !== id) void this.session.load(id);
      });
    });
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected onPick(id: string, title: string): void {
    if (this.wide()) this.pickedId.set(id);
    else this.onOpen(id, title);
  }

  protected onOpen(id: string, title: string): void {
    void this.router.navigate(['/notes', entitySlugSegment(title, id)]);
  }

  protected async onCreate(text: string): Promise<void> {
    if (this.creating()) return;
    this.creating.set(true);
    try {
      await this.workspace.ensureWritable();
      const note = await this.notesService.create(text.trim(), this.currentFolder());
      this.draft.set('');
      this.onClearFilters();
      this.pickedId.set(note.id);
    } catch (e) {
      this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
    } finally {
      this.creating.set(false);
    }
  }

  protected onDelete(id: string, title: string): void {
    confirmNoteDelete(this.confirm, this.i18n, title, async () => {
      try {
        await this.notesService.deleteToTrash(id);
        await this.saves.discard(id);
      } catch (e) {
        this.errors.report(e);
      }
    });
  }

  protected onToggleSearch(): void {
    this.searchOpen.update((open) => !open);
    if (!this.searchOpen()) return this.onQueryChange('');
    afterNextRender(() => this.searchField()?.focus(), { injector: this.injector });
  }

  protected onToggleTags(): void {
    this.tagsOpen.update((open) => !open);
    if (!this.tagsOpen()) this.activeTagIds.set(new Set());
  }

  protected onToggleTag(id: string): void {
    this.activeTagIds.update((set) => {
      const next = new Set(set);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  protected onQueryChange(value: string): void {
    this.query.set(value);
    this.limit.set(PAGE_SIZE);
  }

  protected onClearFilters(): void {
    this.onQueryChange('');
    this.activeTagIds.set(new Set());
  }

  protected onShowMore(): void {
    this.limit.update((n) => n + PAGE_SIZE);
  }

  protected onMore(key: string): void {
    if (key === 'folder') return this.folders.create(this.currentFolder());
    this.compact.update((v) => !v);
    try {
      localStorage.setItem(COMPACT_KEY, this.compact() ? '1' : '0');
    } catch {
      // why: preference is a convenience; private mode must not break the list.
    }
  }

  protected onFolderNavigate(path: string): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { folder: path || null },
      queryParamsHandling: 'merge',
    });
  }
}
