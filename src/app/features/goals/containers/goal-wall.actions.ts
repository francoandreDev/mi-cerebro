import { inject, signal } from '@angular/core';

import { AutosaveService } from '@core/autosave/autosave.service';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';

import type { GoalEdit } from '../components/goal-panel.component';
import { GoalsService } from '../services/goals.service';

// Everything /goals writes. Plain class built in the container's injection context.
export class GoalWallActions {
  private readonly goals = inject(GoalsService);
  private readonly autosave = inject(AutosaveService);
  private readonly workspace = inject(WorkspaceService);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);
  private queue: Promise<unknown> = Promise.resolve();

  readonly confirm = new ConfirmController();
  readonly creating = signal(false);

  async create(raw: string, folder: string): Promise<string | null> {
    const title = raw.trim();
    if (!title || this.creating()) return null;
    this.creating.set(true);
    let id: string | null = null;
    await this.write(async () => {
      id = (await this.goals.create(title, folder)).id;
    });
    this.creating.set(false);
    return id;
  }

  // why: each edit reads the file, changes it and writes it back; two quick clicks have
  //      to run one after the other or the second would undo the first.
  edit(id: string, change: GoalEdit): Promise<void> {
    const run = this.queue.then(() =>
      this.write(async () => {
        await this.goals.save(change(await this.goals.read(id)));
      }),
    );
    this.queue = run;
    return run;
  }

  remove(id: string): void {
    const title = this.goals.summaries().find((s) => s.id === id)?.title;
    this.confirm.ask(
      {
        title: this.i18n.t('goals.confirm.delete.title'),
        message: this.i18n.t('goals.deleteConfirm', {
          title: title || this.i18n.t('goals.untitledTitle'),
        }),
        confirmLabel: this.i18n.t('goals.confirm.delete.confirm'),
        cancelLabel: this.i18n.t('goals.confirm.cancel'),
        tone: 'danger',
      },
      () =>
        this.write(async () => {
          await this.goals.deleteToTrash(id);
          await this.autosave.clear(id);
        }),
    );
  }

  report(error: unknown): void {
    this.errors.report(withReauthIfNeeded(error, () => this.workspace.reauthorize()));
  }

  private async write(run: () => Promise<void>): Promise<void> {
    try {
      await this.workspace.ensureWritable();
      await run();
    } catch (e) {
      this.report(e);
    }
  }
}
