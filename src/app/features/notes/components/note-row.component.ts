import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { Tag } from '@core/tags/tag.types';
import { IconComponent } from '@shared/icon/icon.component';
import { McShortDatePipe } from '@shared/pipes/mc-date.pipe';
import { TagChipComponent } from '@shared/tags/tag-chip.component';

import type { NoteSummary } from '../models/note.types';

@Component({
  selector: 'mc-note-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, McShortDatePipe, TagChipComponent],
  template: `
    <button
      type="button"
      class="open"
      [class.selected]="selected()"
      [attr.aria-current]="selected() ? 'true' : null"
      (click)="pick.emit()"
      (dblclick)="open.emit()"
    >
      <span class="line">
        <span class="title mc-ellipsis">{{ title() }}</span>
        <time class="when" [attr.datetime]="note().updatedAt">{{
          note().updatedAt | mcShortDate
        }}</time>
      </span>
      @if (!compact()) {
        <span class="line">
          <span class="preview mc-ellipsis">{{ note().preview }}</span>
          @if (tag(); as first) {
            <mc-tag-chip [tag]="first" [plain]="true" />
          }
        </span>
      }
    </button>
    <button type="button" class="delete" [attr.aria-label]="deleteLabel()" (click)="remove.emit()">
      <mc-icon name="trash" />
    </button>
  `,
  styles: `
    :host {
      position: relative;
      display: block;
      /* why: with hundreds of rows the browser skips layout/paint of the off-screen
         ones; the intrinsic size keeps the scrollbar stable. */
      content-visibility: auto;
      contain-intrinsic-size: auto 70px;
    }
    .open {
      display: flex;
      flex-direction: column;
      gap: 3px;
      width: 100%;
      padding: 12px 14px;
      border-bottom: 1px solid var(--mc-border-default);
      text-align: left;
    }
    .open:hover {
      background: var(--mc-bg-hover);
    }
    .open.selected {
      border-color: transparent;
      border-radius: var(--mc-radius-md);
      background: var(--mc-bg-selected);
    }
    .open:focus-visible {
      outline: 2px solid var(--mc-accent-primary);
      outline-offset: -2px;
      box-shadow: none;
    }
    .line {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .title {
      flex: 1;
      color: var(--mc-fg-primary);
      font-size: 15px;
      font-weight: 600;
      line-height: 1.4;
    }
    .preview {
      flex: 1;
      min-height: 21px;
      color: var(--mc-fg-muted);
      font-size: 14px;
      line-height: 1.5;
    }
    .when {
      flex: none;
      color: var(--mc-fg-muted);
      font-size: 13px;
    }
    .selected .when,
    .selected .preview {
      color: color-mix(in srgb, var(--mc-fg-muted) 80%, var(--mc-fg-primary));
    }
    mc-tag-chip {
      flex: none;
      max-width: 40%;
    }
    .delete {
      position: absolute;
      top: 6px;
      right: 8px;
      display: none;
      place-items: center;
      width: 32px;
      height: 32px;
      border-radius: 6px;
      background: var(--mc-bg-elevated);
      color: var(--mc-fg-muted);
    }
    .delete:hover {
      color: var(--mc-danger-text);
    }
    /* why: stays focusable by keyboard while invisible, so it can't be display:none
       until hovered; touch screens delete from the open note instead. */
    @media (hover: hover) {
      .delete {
        display: grid;
        opacity: 0;
      }
      :host(:hover) .delete,
      .delete:focus-visible {
        opacity: 1;
      }
    }
  `,
})
export class NoteRowComponent {
  readonly note = input.required<NoteSummary>();
  readonly availableTags = input.required<readonly Tag[]>();
  readonly selected = input(false);
  readonly compact = input(false);
  readonly pick = output<void>();
  readonly open = output<void>();
  readonly remove = output<void>();

  private readonly i18n = inject(I18nService);

  protected readonly title = computed(
    () => this.note().title || this.i18n.t('notes.untitledTitle'),
  );
  // why: one tag fits next to the preview; the open note shows all of them.
  protected readonly tag = computed(() => {
    const first = this.note().tags[0];
    return this.availableTags().find((t) => t.id === first) ?? null;
  });
  protected readonly deleteLabel = computed(() =>
    this.i18n.t('notes.wall.deleteAria').replace('{title}', this.title()),
  );
}
