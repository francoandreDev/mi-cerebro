import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import type { JSONContent } from '@tiptap/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { Tag } from '@core/tags/tag.types';
import { EditorComponent } from '@shared/editor/editor.component';
import type { EntitySaveStatus } from '@shared/entity-editor/entity-editor.component';
import { TagChipComponent } from '@shared/tags/tag-chip.component';

import { NOTE_KIND, type Note } from '../models/note.types';

// The selected note next to the list: read it and fix it without leaving; dates,
// connections, reminders and the rest live behind "Abrir".
@Component({
  selector: 'mc-note-side-pane',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EditorComponent, TagChipComponent],
  template: `
    <header>
      <div class="tags">
        @for (tag of shownTags(); track tag.id) {
          <mc-tag-chip [tag]="tag" [plain]="true" />
        }
      </div>
      <span class="status" role="status" [attr.data-status]="status()">{{ statusLabel() }}</span>
      <button type="button" class="mc-btn" (click)="open.emit()">{{ t('notes.pane.open') }}</button>
    </header>
    <ng-content />
    <h2>
      <textarea
        rows="1"
        [value]="note().title"
        [placeholder]="t('notes.untitledTitle')"
        [attr.aria-label]="t('notes.pane.title')"
        [readOnly]="!editable()"
        (input)="onTitle($event)"
        (keydown.enter)="onTitleEnter($event, editor)"
      ></textarea>
    </h2>
    <mc-editor
      #editor
      tools="none"
      [value]="note().body"
      [placeholder]="t('notes.placeholderBody')"
      [editable]="editable()"
      [entityId]="note().id"
      [entityTitle]="note().title"
      [entityKind]="kind"
      (valueChange)="bodyChange.emit($event)"
    />
  `,
  styleUrl: './note-side-pane.component.css',
  host: { role: 'region', '[attr.aria-label]': "t('notes.pane.aria')" },
})
export class NoteSidePaneComponent {
  protected readonly kind = NOTE_KIND;
  readonly note = input.required<Note>();
  readonly status = input.required<EntitySaveStatus>();
  readonly availableTags = input.required<readonly Tag[]>();
  readonly editable = input(true);
  readonly titleChange = output<string>();
  readonly bodyChange = output<JSONContent>();
  readonly open = output<void>();

  private readonly i18n = inject(I18nService);

  protected readonly shownTags = computed(() =>
    this.availableTags().filter((tag) => this.note().tags.includes(tag.id)),
  );
  protected readonly statusLabel = computed(() =>
    this.t(`entity.status.${this.editable() ? this.status() : 'readonly'}`),
  );

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected onTitle(event: Event): void {
    const field = event.target as HTMLTextAreaElement;
    const clean = field.value.replace(/\s*\n\s*/g, ' ');
    if (clean !== field.value) field.value = clean;
    this.titleChange.emit(clean);
  }

  protected onTitleEnter(event: Event, editor: EditorComponent): void {
    event.preventDefault();
    editor.focusStart();
  }
}
