import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';

import { DashboardService } from '@core/dashboard/dashboard.service';
import { keepClock } from '@core/dashboard/keep-clock';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import { CreationIntentService } from '@core/intents/creation-intent.service';
import {
  ReminderActionsService,
  type SnoozePreset,
} from '@core/reminders/reminder-actions.service';
import { RemindersCadenceService } from '@core/reminders/reminders-cadence.service';
import { TagsService } from '@core/tags/tags.service';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';
import { PageHeaderComponent } from '@shared/ui/page-header.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';
import { createListCursor } from '@shared/utils/list-cursor';

import { PalomarCardComponent } from '../components/palomar-card.component';
import { ReminderDetailComponent } from '../components/reminder-detail.component';
import { ReminderFiltersComponent } from '../components/reminder-filters.component';
import { ReminderRowComponent } from '../components/reminder-row.component';
import { ReminderUndoToastComponent } from '../components/undo-toast.component';
import { applyDraft, draftOf, type ReminderDraft } from '../models/reminder-draft';
import type { Reminder, ReminderSummary } from '../models/reminder.types';
import { ReminderDeletionService } from '../services/reminder-deletion.service';
import { RemindersService } from '../services/reminders.service';
import { dismissPalomaManually } from '../utils/paloma-flight';
import { parseQuickAdd } from '../utils/parse-due';
import {
  groupByDay,
  groupByTag,
  matchesFilter,
  toRow,
  type ReminderFilter,
  type ReminderGroup,
  type RowContext,
} from '../utils/reminder-rows';
import { registerReminderShortcuts } from './reminders.shortcuts';
import { registerRemindersShortcutsTutorial } from './reminders-shortcuts.tutorial';
import { registerRemindersSnoozeTutorial } from './reminders-snooze.tutorial';
import { registerRemindersTutorial } from './reminders.tutorial';

const NO_FILTER: ReminderFilter = { query: '', from: '', to: '' };
const UNDO_MS = 6000;
const SNOOZE_ANIMATION_MS = 620;

@Component({
  selector: 'mc-reminders',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ConfirmDialogComponent,
    EmptyStateComponent,
    PageHeaderComponent,
    PalomarCardComponent,
    ReminderDetailComponent,
    ReminderFiltersComponent,
    ReminderRowComponent,
    ReminderUndoToastComponent,
    TextFieldComponent,
  ],
  templateUrl: './reminders.container.html',
  styleUrl: './reminders.container.css',
})
export class RemindersContainer {
  protected readonly i18n = inject(I18nService);
  protected readonly tags = inject(TagsService);
  private readonly reminders = inject(RemindersService);
  private readonly actions = inject(ReminderActionsService);
  private readonly deletion = inject(ReminderDeletionService);
  private readonly cadence = inject(RemindersCadenceService);
  private readonly workspace = inject(WorkspaceService);
  private readonly errors = inject(ErrorService);
  private readonly creationIntent = inject(CreationIntentService);
  private readonly clock = inject(DashboardService);

  private readonly addField = viewChild.required<TextFieldComponent>('addField');
  private readonly filtersPanel = viewChild(ReminderFiltersComponent);

  protected readonly text = signal('');
  protected readonly searching = signal(false);
  protected readonly filter = signal(NO_FILTER);
  protected readonly byCategory = signal(false);
  protected readonly showDelivered = signal(false);
  protected readonly selectedId = signal<string | null>(null);
  protected readonly draft = signal<ReminderDraft | null>(null);
  protected readonly snoozingId = signal<string | null>(null);
  protected readonly undo = signal<Reminder | null>(null);
  protected readonly cursor = createListCursor();
  protected readonly confirm = new ConfirmController();
  private undoTimer: ReturnType<typeof setTimeout> | undefined;
  private lastCreationAt = 0;

  private readonly context = computed<RowContext>(() => ({
    now: this.clock.now(),
    t: (key, params) => this.i18n.t(key, params),
    leadMinutes: (r) => this.cadence.leadMinutesFor(r.sourceKind, r.sourceId),
  }));

  private readonly pending = computed(() => this.reminders.summaries().filter((r) => !r.done));
  protected readonly pendingRows = computed(() =>
    this.pending().map((r) => toRow(r, this.context())),
  );
  protected readonly filtering = computed(() => {
    const { query, from, to } = this.filter();
    return query.trim() !== '' || from !== '' || to !== '';
  });

  protected readonly groups = computed<readonly ReminderGroup[]>(() => {
    const context = this.context();
    const matching = this.reminders
      .summaries()
      .filter((r) => r.done === this.showDelivered() && matchesFilter(r, this.filter()));
    if (this.byCategory()) return groupByTag(matching, this.tags.tags(), context);
    const byDay = groupByDay(matching, context);
    return this.showDelivered() ? [...byDay].reverse() : byDay;
  });

  protected readonly selectedRow = computed(() => {
    const selected = this.reminders.summaries().find((r) => r.id === this.selectedId());
    return selected ? toRow(selected, this.context()) : null;
  });

  constructor() {
    keepClock();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.undoTimer));
    effect(() => {
      const request = this.creationIntent.requestedCreate();
      if (request?.kind !== 'reminder' || request.requestedAt <= this.lastCreationAt) return;
      this.lastCreationAt = request.requestedAt;
      untracked(() => this.focusAdd());
    });
    registerReminderShortcuts({
      add: () => this.focusAdd(),
      search: () => this.openSearch(),
      move: (delta) => this.moveCursor(delta),
      open: () => this.withFocused((r) => this.select(r)),
      toggleDone: () => this.withFocused((r) => (r.done ? this.reopen(r) : this.complete(r))),
      remove: () => this.withFocused((r) => this.remove(r)),
    });
    registerRemindersTutorial();
    registerRemindersShortcutsTutorial();
    registerRemindersSnoozeTutorial();
  }

  protected async add(): Promise<void> {
    const raw = this.text().trim();
    if (!raw) return;
    const parsed = parseQuickAdd(raw);
    await this.guard(async () => {
      await this.workspace.ensureWritable();
      await this.reminders.create(parsed.title, parsed.dueAt);
      this.text.set('');
      this.clock.tick();
      // why: the new one is pending; staying on the delivered list would hide it.
      this.showDelivered.set(false);
    });
  }

  protected toggleSearch(): void {
    if (this.searching()) {
      this.searching.set(false);
      this.clearFilters();
    } else this.openSearch();
  }

  protected clearFilters(): void {
    this.filter.set(NO_FILTER);
    this.byCategory.set(false);
  }

  protected select(r: ReminderSummary): void {
    this.selectedId.set(r.id);
    this.draft.set(draftOf(r));
  }

  protected closeDetail(): void {
    this.selectedId.set(null);
    this.draft.set(null);
  }

  protected async addTag(label: string): Promise<void> {
    await this.guard(async () => {
      await this.workspace.ensureWritable();
      const tag = await this.tags.touch(label);
      this.draft.update((d) =>
        d && !d.tags.includes(tag.id) ? { ...d, tags: [...d.tags, tag.id] } : d,
      );
    });
  }

  protected async saveDetail(id: string): Promise<void> {
    const draft = this.draft();
    if (!draft) return;
    await this.guard(async () => {
      await this.workspace.ensureWritable();
      await this.reminders.save(applyDraft(await this.reminders.read(id), draft));
      this.closeDetail();
    });
  }

  protected async complete(r: ReminderSummary): Promise<void> {
    // why: only a one-shot leaves the palomar for good; a repeating one comes back with
    //      its next date, so it just settles in place.
    if (r.recurrence) this.settle(r.id);
    else dismissPalomaManually(r.id);
    await this.guard(() => this.actions.complete(r.id));
    if (this.selectedId() === r.id) this.closeDetail();
  }

  protected async reopen(r: ReminderSummary): Promise<void> {
    await this.guard(() => this.actions.reopen(r.id));
  }

  protected async snooze(r: ReminderSummary, preset: SnoozePreset): Promise<void> {
    this.settle(r.id);
    await this.guard(() => this.actions.snooze(r.id, preset));
    if (this.selectedId() === r.id) this.closeDetail();
  }

  protected async duplicate(r: ReminderSummary): Promise<void> {
    await this.guard(async () => {
      await this.workspace.ensureWritable();
      await this.reminders.create(r.title, r.dueAt, undefined, {
        recurrence: r.recurrence,
        paused: r.paused,
      });
    });
  }

  protected async remove(r: ReminderSummary): Promise<void> {
    const confirmKey = this.deletion.confirmKeyFor(r);
    if (confirmKey) {
      const title = r.title || this.i18n.t('reminders.untitled');
      this.confirm.ask(
        {
          title: this.i18n.t('reminders.confirm.disable.title'),
          message: this.i18n.t(confirmKey, { title }),
          confirmLabel: this.i18n.t('reminders.confirm.disable.confirm'),
          cancelLabel: this.i18n.t('reminders.confirm.cancel'),
          tone: 'danger',
        },
        () =>
          this.guard(async () => {
            await this.deletion.disableSource(r);
            this.closeDetail();
          }),
      );
      return;
    }
    await this.guard(async () => {
      this.offerUndo(await this.deletion.trash(r.id));
      this.closeDetail();
    });
  }

  protected async restore(): Promise<void> {
    const deleted = this.undo();
    this.undo.set(null);
    if (!deleted) return;
    await this.guard(async () => {
      await this.workspace.ensureWritable();
      await this.reminders.restore(deleted);
    });
  }

  private offerUndo(deleted: Reminder): void {
    clearTimeout(this.undoTimer);
    this.undo.set(deleted);
    this.undoTimer = setTimeout(() => this.undo.set(null), UNDO_MS);
  }

  private settle(id: string): void {
    this.snoozingId.set(id);
    setTimeout(() => {
      if (this.snoozingId() === id) this.snoozingId.set(null);
    }, SNOOZE_ANIMATION_MS);
  }

  private focusAdd(): void {
    queueMicrotask(() => this.addField().focus());
  }

  private openSearch(): void {
    this.searching.set(true);
    setTimeout(() => this.filtersPanel()?.focus());
  }

  private moveCursor(delta: number): void {
    this.cursor.move(delta, [
      ...new Set(this.groups().flatMap((g) => g.rows.map((row) => row.summary.id))),
    ]);
    const id = this.cursor.focusedId();
    if (!id) return;
    document
      .querySelector(`mc-reminder-row [data-paloma-id="${CSS.escape(id)}"]`)
      ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  private withFocused(run: (r: ReminderSummary) => unknown): void {
    const focused = this.reminders.summaries().find((r) => r.id === this.cursor.focusedId());
    if (focused) void run(focused);
  }

  private async guard(run: () => Promise<void>): Promise<void> {
    try {
      await run();
    } catch (e) {
      this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
    }
  }
}
