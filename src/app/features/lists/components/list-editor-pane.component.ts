import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import type { JSONContent } from '@tiptap/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { Tag } from '@core/tags/tag.types';
import type { ChalkLayer } from '@shared/chalk/chalk.types';
import { ChalkboardOverlayComponent } from '@shared/chalk/chalkboard-overlay.component';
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

import { LIST_KIND, type List } from '../models/list.types';

@Component({
  selector: 'mc-list-editor-pane',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ChalkboardOverlayComponent,
    ConnectionsPanelContainer,
    EditorComponent,
    EntityEditorComponent,
    EntityFieldComponent,
    EntityReminderContainer,
    EntityVersionsComponent,
    MenuItemComponent,
    TagPickerComponent,
  ],
  templateUrl: './list-editor-pane.component.html',
  styles: `
    :host {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-width: 0;
    }
  `,
})
export class ListEditorPaneComponent {
  protected readonly entityKind = LIST_KIND;
  readonly list = input.required<List>();
  readonly folder = input('');
  readonly updatedAt = input.required<string>();
  readonly status = input<EntitySaveStatus>('saved');
  readonly availableTags = input.required<readonly Tag[]>();
  readonly editable = input<boolean>(true);
  readonly titleChange = output<string>();
  readonly bodyChange = output<JSONContent>();
  readonly removeList = output<void>();
  readonly moveToFolder = output<void>();
  readonly addTag = output<string>();
  readonly removeTag = output<string>();
  readonly chalkLayersChange = output<readonly ChalkLayer[]>();

  // why: "vista pizarra completa" — sólo UI, sesión, no persiste al JSON de la
  //      lista. Distinto del modo tiza, que dibuja encima del texto.
  protected readonly boardStyleOn = signal(false);
  protected readonly chalkOn = signal(false);

  private readonly i18n = inject(I18nService);
  protected readonly crumbs = computed(() =>
    entityCrumbs(this.t('lists.title'), '/lists', this.folder()),
  );

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }
}
