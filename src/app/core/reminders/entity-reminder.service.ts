import { Injectable, inject } from '@angular/core';

import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import type { EntityRef } from '@core/relations/relation.types';
import { RelationsService } from '@core/relations/relations.service';
import type { ReminderSummary } from '@features/reminders/models/reminder.types';
import { RemindersService } from '@features/reminders/services/reminders.service';

export interface EntityReminder {
  readonly relationId: string;
  readonly reminder: ReminderSummary;
}

// why: lets any entity carry a one-off reminder without touching its own file
//      format — the link is an ordinary Relation (features.md §10bis) from the
//      entity to a normal reminder, which stays editable in /reminders. Tasks,
//      goals and writings keep their own deadline-driven reminders.
@Injectable({ providedIn: 'root' })
export class EntityReminderService {
  private readonly reminders = inject(RemindersService);
  private readonly relations = inject(RelationsService);
  private readonly workspace = inject(WorkspaceService);
  private readonly errors = inject(ErrorService);

  pendingFor(ref: EntityRef): readonly EntityReminder[] {
    const byId = new Map(this.reminders.summaries().map((r) => [r.id, r]));
    return this.relations.outgoingFor(ref).flatMap((relation) => {
      // why: a reminder merely mentioned in the text (origin 'editor') is a
      //      connection — removing it here would trash someone else's reminder.
      if (relation.origin !== 'manual') return [];
      const reminder = relation.to.kind === 'reminder' ? byId.get(relation.to.id) : undefined;
      return reminder && !reminder.done ? [{ relationId: relation.id, reminder }] : [];
    });
  }

  async add(ref: EntityRef, title: string, dueAt: string): Promise<boolean> {
    return this.guard(async () => {
      const reminder = await this.reminders.create(title, dueAt);
      await this.relations.create({
        from: ref,
        to: { kind: 'reminder', id: reminder.id },
        origin: 'manual',
      });
    });
  }

  async remove(item: EntityReminder): Promise<boolean> {
    return this.guard(async () => {
      await this.reminders.deleteToTrash(item.reminder.id);
      await this.relations.remove(item.relationId);
    });
  }

  private async guard(run: () => Promise<void>): Promise<boolean> {
    try {
      await this.workspace.ensureWritable();
      await run();
      return true;
    } catch (e) {
      this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
      return false;
    }
  }
}
