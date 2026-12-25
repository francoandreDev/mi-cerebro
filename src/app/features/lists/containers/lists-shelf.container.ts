import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  linkedSignal,
  signal,
  viewChild,
  type ElementRef,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

import { AutosaveService } from '@core/autosave/autosave.service';
import { AppError } from '@core/errors/app-error';
import { ERROR_CODES } from '@core/errors/error.codes';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { FolderActionsController } from '@core/folders/folder-actions.controller';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { LockService } from '@core/locks/lock.service';
import { entitySlugSegment } from '@core/routing/entity-slug';
import { TagsService } from '@core/tags/tags.service';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { FolderActionDialogComponent } from '@shared/folder-action-dialog/folder-action-dialog.component';
import { FolderBreadcrumbComponent } from '@shared/folder-breadcrumb/folder-breadcrumb.component';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';
import { registerQuickAddShortcut } from '@shared/utils/quick-add-shortcut';

import { ChalkEntryComponent } from '../components/chalk-entry.component';
import { ChalkRailComponent, type RailGroup } from '../components/chalk-rail.component';
import { LIST_KIND, type ListSummary } from '../models/list.types';
import { appendListItem } from '../services/append-list-item';
import {
  ALPHABET,
  alphaSections,
  matchesQuery,
  recentFirst,
  tagSections,
  type ListOrder,
  type ListSection,
} from '../services/list-sections';
import { ListsService } from '../services/lists.service';
import { registerListsFoldersTutorial } from './lists-folders.tutorial';
import { registerListsShelfTutorial } from './lists-shelf.tutorial';

// Past this many lists, looking for one by date stops working and the A–Z rail returns.
const RAIL_FROM = 20;

@Component({
  selector: 'mc-lists-shelf',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ChalkEntryComponent,
    ChalkRailComponent,
    ConfirmDialogComponent,
    FolderActionDialogComponent,
    FolderBreadcrumbComponent,
    MenuButtonComponent,
    TextFieldComponent,
  ],
  templateUrl: './lists-shelf.container.html',
  styleUrl: './lists-shelf.container.css',
})
export class ListsShelfContainer {
  private readonly listsService = inject(ListsService);
  private readonly autosave = inject(AutosaveService);
  private readonly locks = inject(LockService);
  private readonly workspace = inject(WorkspaceService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);
  private readonly flow = viewChild<ElementRef<HTMLElement>>('flow');
  private lastAdd: Promise<void> = Promise.resolve();

  protected readonly tags = inject(TagsService).tags;
  protected readonly confirm = new ConfirmController();
  protected readonly folders = new FolderActionsController(LIST_KIND);
  protected readonly allFolders = this.listsService.folders;
  protected readonly draft = signal('');
  protected readonly query = signal('');
  protected readonly activeKey = signal<string | null>(null);
  private readonly creating = signal(false);
  private readonly chosenOrder = signal<ListOrder | null>(null);

  private readonly params = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });
  protected readonly currentFolder = computed(() => this.params().get('folder') ?? '');
  protected readonly inCurrentFolder = computed(() =>
    this.listsService.summaries().filter((s) => s.folder === this.currentFolder()),
  );
  protected readonly visible = computed(() =>
    this.inCurrentFolder().filter((s) => matchesQuery(s, this.query())),
  );
  private readonly many = computed(() => this.inCurrentFolder().length > RAIL_FROM);
  protected readonly order = computed<ListOrder>(
    () => this.chosenOrder() ?? (this.many() ? 'alpha' : 'recent'),
  );
  protected readonly showRail = computed(
    () => this.many() && this.order() !== 'recent' && this.visible().length > 0,
  );
  // why: adding an item updates its list's date. Re-sorting right then would move the
  //      column (and the open field) away from under the person's hands, so the order is
  //      the one from when they arrived; only new lists come in, on top.
  private readonly recentIds = linkedSignal<readonly ListSummary[], readonly string[]>({
    source: this.listsService.summaries,
    computation: (lists, previous) => {
      const known = new Set(previous?.value);
      const present = new Set(lists.map((l) => l.id));
      return [
        ...recentFirst(lists.filter((l) => !known.has(l.id))).map((l) => l.id),
        ...(previous?.value.filter((id) => present.has(id)) ?? []),
      ];
    },
  });
  private readonly byLetter = computed(() => alphaSections(this.visible()));
  protected readonly sections = computed<readonly ListSection[]>(() => {
    const lists = this.visible();
    if (this.order() === 'tag') {
      return tagSections(lists, this.tags(), this.t('lists.board.untagged'));
    }
    if (this.order() === 'alpha') {
      return [{ key: 'alpha', label: '', lists: this.byLetter().flatMap((s) => s.lists) }];
    }
    const position = new Map(this.recentIds().map((id, i) => [id, i]));
    const rank = (l: ListSummary): number => position.get(l.id) ?? 0;
    return [{ key: 'recent', label: '', lists: [...lists].sort((a, b) => rank(a) - rank(b)) }];
  });
  // First list of each letter: where the A–Z rail jumps to.
  protected readonly letterOf = computed<ReadonlyMap<string, string>>(
    () =>
      new Map(
        this.order() === 'alpha'
          ? this.byLetter().flatMap((s) => s.lists.slice(0, 1).map((l) => [l.id, s.key] as const))
          : [],
      ),
  );
  protected readonly railGroups = computed<readonly RailGroup[]>(() => {
    if (this.order() === 'tag') return this.sections();
    const have = new Set(this.byLetter().map((s) => s.key));
    return ALPHABET.map((key) => ({ key, label: key, empty: !have.has(key) }));
  });
  protected readonly moreOptions = computed<readonly MenuOption[]>(() => [
    { key: 'recent', label: this.t('lists.board.orderRecent'), checked: this.order() === 'recent' },
    { key: 'alpha', label: this.t('lists.board.orderAlpha'), checked: this.order() === 'alpha' },
    { key: 'tag', label: this.t('lists.board.orderTag'), checked: this.order() === 'tag' },
    { key: 'folder', label: this.t('lists.board.newFolder'), icon: 'folder-plus', separator: true },
  ]);

  constructor() {
    registerListsShelfTutorial();
    registerQuickAddShortcut('lists');
    registerListsFoldersTutorial();
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected onMore(key: string): void {
    if (key === 'folder') this.folders.create(this.currentFolder());
    else this.setOrder(key as ListOrder);
  }

  protected setOrder(order: ListOrder): void {
    this.chosenOrder.set(order);
    this.flow()?.nativeElement.scrollTo({ top: 0 });
    this.activeKey.set(null);
  }

  protected onOpen(id: string, title: string): void {
    void this.router.navigate(['/lists', entitySlugSegment(title, id)]);
  }

  protected onJump(key: string): void {
    const target = this.anchors().find((h) => h.dataset['sectionKey'] === key);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    target.querySelector<HTMLElement>('.open')?.focus({ preventScroll: true });
    this.activeKey.set(key);
  }

  protected onScroll(): void {
    const top = (this.flow()?.nativeElement.getBoundingClientRect().top ?? 0) + 24;
    const passed = this.anchors().filter((h) => h.getBoundingClientRect().top <= top);
    const key = passed.at(-1)?.dataset['sectionKey'];
    if (key) this.activeKey.set(key);
  }

  protected async onCreate(title: string): Promise<void> {
    if (this.creating()) return;
    this.creating.set(true);
    try {
      await this.workspace.ensureWritable();
      const list = await this.listsService.create(title.trim(), this.currentFolder());
      this.draft.set('');
      this.onOpen(list.id, list.title);
    } catch (e) {
      this.report(e);
    } finally {
      this.creating.set(false);
    }
  }

  // why: queued, so typing two items quickly can't make the second overwrite the first.
  protected onAddItem(id: string, text: string): void {
    this.lastAdd = this.lastAdd.then(() => this.addItem(id, text));
  }

  protected onDelete(id: string, title: string): void {
    const label = title || this.t('lists.untitledTitle');
    this.confirm.ask(
      {
        title: this.t('lists.confirm.delete.title'),
        message: this.t('lists.deleteConfirm').replace('{title}', label),
        confirmLabel: this.t('lists.confirm.delete.confirm'),
        cancelLabel: this.t('lists.confirm.cancel'),
        tone: 'danger',
      },
      async () => {
        try {
          await this.listsService.deleteToTrash(id);
          await this.autosave.clear(id);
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

  private async addItem(id: string, text: string): Promise<void> {
    try {
      await this.workspace.ensureWritable();
      await this.autosave.flush(id);
      const lock = await this.locks.acquire(LIST_KIND, id);
      if (!lock.granted) throw new AppError(ERROR_CODES.AUT_005, { severity: 'warning' });
      try {
        const list = await this.listsService.read(id);
        await this.listsService.save({ ...list, body: appendListItem(list.body, text) });
      } finally {
        this.locks.release(LIST_KIND, id);
      }
    } catch (e) {
      this.report(e, () => this.onAddItem(id, text));
    }
  }

  private anchors(): readonly HTMLElement[] {
    const flow = this.flow()?.nativeElement;
    return flow ? [...flow.querySelectorAll<HTMLElement>('[data-section-key]')] : [];
  }

  private report(e: unknown, retry?: () => void): void {
    this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize(), retry));
  }
}
