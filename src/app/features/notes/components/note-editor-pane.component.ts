import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import type { JSONContent } from '@tiptap/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { Tag } from '@core/tags/tag.types';
import { ConnectionsPanelContainer } from '@shared/connections/connections-panel.container';
import { EditorComponent } from '@shared/editor/editor.component';
import { MenuItemComponent } from '@shared/editor/menu-item.component';
import { entityCrumbs } from '@shared/entity-editor/entity-crumbs';
import { EntityDateComponent } from '@shared/entity-editor/entity-date.component';
import {
  EntityEditorComponent,
  type EntitySaveStatus,
} from '@shared/entity-editor/entity-editor.component';
import { EntityFieldComponent } from '@shared/entity-editor/entity-field.component';
import { EntityReminderContainer } from '@shared/entity-editor/entity-reminder.container';
import { EntityVersionsComponent } from '@shared/entity-editor/entity-versions.component';
import { TagPickerComponent } from '@shared/tags/tag-picker.component';

import { NOTE_KIND, type Note } from '../models/note.types';

@Component({
  selector: 'mc-note-editor-pane',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ConnectionsPanelContainer,
    EditorComponent,
    EntityDateComponent,
    EntityEditorComponent,
    EntityFieldComponent,
    EntityReminderContainer,
    EntityVersionsComponent,
    MenuItemComponent,
    TagPickerComponent,
  ],
  templateUrl: './note-editor-pane.component.html',
  styles: `
    :host {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-width: 0;
    }
  `,
})
export class NoteEditorPaneComponent {
  protected readonly entityKind = NOTE_KIND;
  readonly note = input.required<Note>();
  readonly folder = input<string>('');
  readonly updatedAt = input.required<string>();
  readonly status = input<EntitySaveStatus>('saved');
  readonly availableTags = input.required<readonly Tag[]>();
  readonly editable = input<boolean>(true);
  readonly titleChange = output<string>();
  readonly bodyChange = output<JSONContent>();
  readonly removeNote = output<void>();
  readonly moveToFolder = output<void>();
  readonly addTag = output<string>();
  readonly removeTag = output<string>();
  readonly scheduledForChange = output<string | null>();

  private readonly i18n = inject(I18nService);
  protected readonly crumbs = computed(() =>
    entityCrumbs(this.t('notes.title'), '/notes', this.folder()),
  );

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }
}
