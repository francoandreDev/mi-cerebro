import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  inject,
  input,
  output,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { FocusModeService } from '@core/focus-mode/focus-mode.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { EDITOR_TOOLS_HOST } from '@shared/editor/editor-handle.types';
import { EditorToolsComponent } from '@shared/editor/editor-tools.component';
import { EditorComponent } from '@shared/editor/editor.component';
import { MoreMenuComponent } from '@shared/editor/more-menu.component';
import { WriteHereDirective } from '@shared/editor/write-here.directive';

import type { EntityCrumb } from './entity-crumbs';

export type EntitySaveStatus = 'saved' | 'saving' | 'unsaved';

const STATUS_KEYS: Readonly<Record<EntitySaveStatus, TranslationKey>> = {
  saved: 'entity.status.saved',
  saving: 'entity.status.saving',
  unsaved: 'entity.status.unsaved',
};

// Shared page layout for note / task / list / writing: the text in the middle,
// its data in a right-hand column, everything else behind "Más". Slots:
//   (default)          the mc-editor, optionally wrapped
//   [entityBanner]     lock banner and similar notices
//   [entityTitleStart] control in front of the title (task checkbox)
//   [entityActions]    extra header buttons, before "Más"
//   [entityMenu]       mc-menu-item entries at the end of "Más"
//   [entityData]       mc-entity-field blocks for the data column
@Component({
  selector: 'mc-entity-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EditorToolsComponent, MoreMenuComponent, RouterLink, WriteHereDirective],
  providers: [{ provide: EDITOR_TOOLS_HOST, useValue: true }],
  templateUrl: './entity-editor.component.html',
  styleUrl: './entity-editor.component.scss',
})
export class EntityEditorComponent {
  readonly crumbs = input.required<readonly EntityCrumb[]>();
  readonly title = input.required<string>();
  readonly titlePlaceholder = input.required<string>();
  readonly status = input<EntitySaveStatus>('saved');
  readonly editable = input<boolean>(true);
  /** Strikes the title through (a finished task). */
  readonly titleDone = input<boolean>(false);
  readonly titleChange = output<string>();

  // why: the layout finds the editor among its projected content, so screens
  //      don't have to wire one to the other.
  protected readonly editor = contentChild(EditorComponent, { descendants: true });
  protected readonly focusMode = inject(FocusModeService);
  private readonly i18n = inject(I18nService);

  protected readonly statusLabel = computed(() =>
    this.t(this.editable() ? STATUS_KEYS[this.status()] : 'entity.status.readonly'),
  );

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  // why: a textarea (so long titles wrap) that must still behave like a
  //      single-line field — pasted line breaks become spaces.
  protected onTitleInput(event: Event): void {
    const field = event.target as HTMLTextAreaElement;
    const clean = field.value.replace(/\s*\n\s*/g, ' ');
    if (clean !== field.value) field.value = clean;
    this.titleChange.emit(clean);
  }

  protected onTitleEnter(event: Event): void {
    event.preventDefault();
    this.editor()?.focusStart();
  }

  protected showData(data: HTMLElement): void {
    data.scrollIntoView({ block: 'start', behavior: 'smooth' });
    data.focus({ preventScroll: true });
  }
}
