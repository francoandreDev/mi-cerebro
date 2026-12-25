import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { Tag } from '@core/tags/tag.types';
import { IconComponent } from '@shared/icon/icon.component';
import { McShortDatePipe } from '@shared/pipes/mc-date.pipe';
import { TagChipComponent } from '@shared/tags/tag-chip.component';

import type { WritingSummary } from '../models/writing.types';
import { wordsLabel } from './words-label';

@Component({
  selector: 'mc-writing-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, McShortDatePipe, TagChipComponent],
  template: `
    <button type="button" class="open" [attr.aria-label]="openLabel()" (click)="open.emit()">
      <span class="title mc-ellipsis">{{ title() }}</span>
      <span class="preview mc-ellipsis">{{ writing().preview }}</span>
    </button>
    <span class="meta tags">
      @for (tag of shownTags(); track tag.id) {
        <mc-tag-chip [tag]="tag" [plain]="true" />
      }
    </span>
    <span class="meta words">{{ words() }}</span>
    <time class="meta" [attr.datetime]="writing().updatedAt">{{
      writing().updatedAt | mcShortDate: 'day'
    }}</time>
    <button type="button" class="delete" [attr.aria-label]="deleteLabel()" (click)="remove.emit()">
      <mc-icon name="trash" />
    </button>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: 18px;
      min-width: 0;
      padding-right: 6px;
      border-bottom: 1px solid var(--mc-border-default);
    }
    :host(:hover) {
      background: var(--mc-bg-hover);
    }
    .open {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
      padding: 12px 14px;
      text-align: left;
    }
    .title {
      color: var(--mc-fg-primary);
      font: 600 18px / 1.3 var(--mc-font-serif);
    }
    .preview {
      color: var(--mc-fg-muted);
      font-size: 14px;
    }
    .meta {
      flex: none;
      color: var(--mc-fg-muted);
      font-size: 13px;
    }
    .tags {
      display: flex;
      gap: 12px;
      max-width: 220px;
      overflow: hidden;
    }
    time {
      min-width: 48px;
      text-align: right;
      text-transform: lowercase;
    }
    .delete {
      display: grid;
      flex: none;
      place-items: center;
      width: 36px;
      height: 36px;
      border-radius: 6px;
      color: var(--mc-fg-muted);
    }
    .delete:hover {
      color: var(--mc-danger-text);
    }
    @media (max-width: 760px) {
      .tags,
      .words {
        display: none;
      }
      :host {
        gap: 8px;
      }
    }
  `,
})
export class WritingRowComponent {
  readonly writing = input.required<WritingSummary>();
  readonly availableTags = input.required<readonly Tag[]>();
  readonly open = output<void>();
  readonly remove = output<void>();

  private readonly i18n = inject(I18nService);
  protected readonly title = computed(
    () => this.writing().title || this.i18n.t('writings.untitledTitle'),
  );
  protected readonly shownTags = computed(() =>
    this.availableTags().filter((tag) => this.writing().tags.includes(tag.id)),
  );
  protected readonly words = computed(() => wordsLabel(this.writing().wordCount, this.i18n));
  protected readonly openLabel = computed(() =>
    this.i18n.t('writings.shelf.openAria', { title: this.title() }),
  );
  protected readonly deleteLabel = computed(() =>
    this.i18n.t('writings.shelf.deleteAria', { title: this.title() }),
  );
}
