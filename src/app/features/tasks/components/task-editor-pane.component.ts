import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import type { JSONContent } from '@tiptap/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { Tag } from '@core/tags/tag.types';
import { ConnectionsPanelContainer } from '@shared/connections/connections-panel.container';
import { EditorComponent } from '@shared/editor/editor.component';
import { MenuItemComponent } from '@shared/editor/menu-item.component';
import { entityCrumbs } from '@shared/entity-editor/entity-crumbs';
import {
  EntityEditorComponent,
  type EntitySaveStatus,
} from '@shared/entity-editor/entity-editor.component';
import { EntityFieldComponent } from '@shared/entity-editor/entity-field.component';
import { EntityReminderContainer } from '@shared/entity-editor/entity-reminder.container';
import { EntityVersionsComponent } from '@shared/entity-editor/entity-versions.component';
import { TagPickerComponent } from '@shared/tags/tag-picker.component';
import { CheckButtonComponent } from '@shared/ui/check-button.component';

import { TASK_KIND, type Task } from '../models/task.types';
import { DueDatesPickerComponent } from './due-dates-picker.component';

export type SaveStatus = EntitySaveStatus;

@Component({
  selector: 'mc-task-editor-pane',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CheckButtonComponent,
    ConnectionsPanelContainer,
    DueDatesPickerComponent,
    EditorComponent,
    EntityEditorComponent,
    EntityFieldComponent,
    EntityReminderContainer,
    EntityVersionsComponent,
    MenuItemComponent,
    TagPickerComponent,
  ],
  templateUrl: './task-editor-pane.component.html',
  styleUrl: './task-editor-pane.component.css',
})
export class TaskEditorPaneComponent {
  protected readonly entityKind = TASK_KIND;
  readonly task = input.required<Task>();
  readonly folder = input<string>('');
  readonly status = input<SaveStatus>('saved');
  readonly availableTags = input.required<readonly Tag[]>();
  readonly editable = input<boolean>(true);
  readonly titleChange = output<string>();
  readonly bodyChange = output<JSONContent>();
  readonly doneChange = output<boolean>();
  readonly addDueDate = output<string>();
  readonly removeDueDate = output<string>();
  readonly reminderEnabledChange = output<boolean>();
  readonly removeTask = output<void>();
  readonly moveToFolder = output<void>();
  readonly addTag = output<string>();
  readonly removeTag = output<string>();

  private readonly i18n = inject(I18nService);
  protected readonly crumbs = computed(() =>
    entityCrumbs(this.t('tasks.title'), '/tasks', this.folder()),
  );
  protected readonly checkLabel = computed(() =>
    this.i18n.t(this.task().done ? 'tasks.card.markPending' : 'tasks.card.markDone', {
      title: this.task().title || this.t('tasks.untitledTitle'),
    }),
  );

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }
  protected onReminderToggle(event: Event): void {
    this.reminderEnabledChange.emit((event.target as HTMLInputElement).checked);
  }
}
