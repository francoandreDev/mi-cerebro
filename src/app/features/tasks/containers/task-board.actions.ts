import { Injector, afterNextRender, inject, signal } from '@angular/core';

import { AutosaveService } from '@core/autosave/autosave.service';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import { between } from '@core/ordering/fractional-position';
import { SettingsService } from '@core/settings/settings.service';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { splitTitleDate } from '@shared/utils/title-date';

import { type Bucket, type BucketedTask, isoDay } from '../services/task-buckets';
import { TasksService } from '../services/tasks.service';

type Mark = 'sprouted' | 'watered';

// Everything the board writes, plus the short-lived feedback that goes with it.
// Plain class built in the container's injection context (like EntityLockController).
export class TaskBoardActions {
  private readonly tasks = inject(TasksService);
  private readonly autosave = inject(AutosaveService);
  private readonly workspace = inject(WorkspaceService);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);
  private readonly settings = inject(SettingsService);
  private readonly injector = inject(Injector);

  readonly confirm = new ConfirmController();
  readonly creating = signal(false);
  /** Read by screen readers after each change. */
  readonly announce = signal('');
  readonly mark = signal<{ readonly id: string; readonly kind: Mark } | null>(null);

  async create(raw: string, folder: string): Promise<boolean> {
    if (raw.trim() === '' || this.creating()) return false;
    this.creating.set(true);
    try {
      const now = new Date();
      const today = isoDay(now, this.settings.timezone());
      const { title, date } = splitTitleDate(raw, today);
      return await this.write(async () => {
        const task = await this.tasks.create(title, folder);
        if (date) {
          await this.tasks.save({
            ...task,
            dueDates: [date],
            ...(date === today ? { enteredHoyAt: now.toISOString() } : {}),
          });
        }
        this.flash(task.id, 'sprouted');
      });
    } finally {
      this.creating.set(false);
    }
  }

  async transplant(id: string, bucket: Bucket, refocus = false): Promise<void> {
    await this.write(async () => {
      await this.tasks.transplant(id, bucket);
      this.say('tasks.garden.aria.transplanted', id, {
        stage: this.i18n.t(`tasks.board.bucket.${bucket}.title`),
      });
      this.flash(id, 'sprouted');
      if (refocus) this.focusCard(id);
    });
  }

  async harvest(id: string): Promise<void> {
    await this.write(async () => {
      await this.tasks.harvest(id);
      this.say('tasks.garden.aria.harvested', id);
    });
  }

  async water(id: string, above: BucketedTask, aboveThat: BucketedTask | null): Promise<void> {
    await this.write(async () => {
      const position = between(aboveThat?.summary.position ?? null, above.summary.position);
      await this.tasks.setPosition(id, position);
      this.say('tasks.garden.aria.watered', id);
      this.flash(id, 'watered');
    });
  }

  remove(id: string): void {
    this.confirm.ask(
      {
        title: this.i18n.t('tasks.confirm.delete.title'),
        message: this.i18n.t('tasks.deleteConfirm', { title: this.titleOf(id) }),
        confirmLabel: this.i18n.t('tasks.confirm.delete.confirm'),
        cancelLabel: this.i18n.t('tasks.confirm.cancel'),
        tone: 'danger',
      },
      async () => {
        await this.write(async () => {
          await this.tasks.deleteToTrash(id);
          await this.autosave.clear(id);
        });
      },
    );
  }

  async devAge(id: string): Promise<void> {
    await this.write(async () => {
      await this.tasks.devAgeAndHarvest(id, 20);
    });
  }

  report(error: unknown): void {
    this.errors.report(withReauthIfNeeded(error, () => this.workspace.reauthorize()));
  }

  private async write(run: () => Promise<void>): Promise<boolean> {
    try {
      await this.workspace.ensureWritable();
      await run();
      return true;
    } catch (e) {
      this.report(e);
      return false;
    }
  }

  private titleOf(id: string): string {
    const title = this.tasks.summaries().find((s) => s.id === id)?.title;
    return title || this.i18n.t('tasks.untitledTitle');
  }

  private say(
    key:
      | 'tasks.garden.aria.transplanted'
      | 'tasks.garden.aria.harvested'
      | 'tasks.garden.aria.watered',
    id: string,
    extra: Record<string, string> = {},
  ): void {
    this.announce.set(this.i18n.t(key, { title: this.titleOf(id), ...extra }));
  }

  private flash(id: string, kind: Mark): void {
    this.mark.set({ id, kind });
    setTimeout(() => {
      if (this.mark()?.id === id) this.mark.set(null);
    }, 480);
  }

  // why: the card is rebuilt inside the other column, so keyboard users would lose
  //      their place after every Shift+arrow.
  private focusCard(id: string): void {
    afterNextRender(
      () =>
        document
          .querySelector<HTMLElement>(`[data-task-id="${CSS.escape(id)}"] .title`)
          ?.focus({ preventScroll: false }),
      { injector: this.injector },
    );
  }
}
