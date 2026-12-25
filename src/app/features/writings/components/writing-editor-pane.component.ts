import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import type { JSONContent } from '@tiptap/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { Tag } from '@core/tags/tag.types';
import { ConnectionsPanelContainer } from '@shared/connections/connections-panel.container';
import { EditorComponent } from '@shared/editor/editor.component';
import { MenuItemComponent } from '@shared/editor/menu-item.component';
import { TypewriterModeService } from '@shared/editor/typewriter-mode.service';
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

import { WRITING_KIND, type Writing } from '../models/writing.types';

@Component({
  selector: 'mc-writing-editor-pane',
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
  templateUrl: './writing-editor-pane.component.html',
  styleUrl: './writing-editor-pane.component.css',
  // why: :host is the pane's own scroll container when typewriter mode is
  //      on — see the `.typewriter-mode` rule in the .css for why it has to
  //      be this element and not an app-shell ancestor.
  host: {
    '[class.typewriter-mode]': 'typewriterMode.active()',
  },
})
export class WritingEditorPaneComponent {
  protected readonly entityKind = WRITING_KIND;
  readonly writing = input.required<Writing>();
  readonly folder = input('');
  readonly updatedAt = input.required<string>();
  readonly status = input<EntitySaveStatus>('saved');
  readonly availableTags = input.required<readonly Tag[]>();
  readonly editable = input<boolean>(true);
  readonly titleChange = output<string>();
  readonly bodyChange = output<JSONContent>();
  readonly deadlineChange = output<string | null>();
  readonly reminderEnabledChange = output<boolean>();
  readonly removeWriting = output<void>();
  readonly moveToFolder = output<void>();
  readonly addTag = output<string>();
  readonly removeTag = output<string>();

  private readonly i18n = inject(I18nService);
  protected readonly typewriterMode = inject(TypewriterModeService);
  protected readonly crumbs = computed(() =>
    entityCrumbs(this.t('writings.title'), '/writings', this.folder()),
  );

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected onReminderToggle(event: Event): void {
    this.reminderEnabledChange.emit((event.target as HTMLInputElement).checked);
  }
}
