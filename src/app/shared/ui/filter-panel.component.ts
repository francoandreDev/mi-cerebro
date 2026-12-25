import { ChangeDetectionStrategy, Component, inject, input, model, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { Tag } from '@core/tags/tag.types';
import { TagChipComponent } from '@shared/tags/tag-chip.component';
import { TextFieldComponent } from '@shared/ui/text-field.component';

// What a "Filtrar" button opens: text search, tags and whatever the section
// projects (toggles, view options). Dumb: the section owns the filter state.
@Component({
  selector: 'mc-filter-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TagChipComponent, TextFieldComponent],
  template: `
    <div class="row">
      <mc-text-field class="search" [placeholder]="searchPlaceholder()" [(value)]="query" />
      <ng-content select="[filterOption]" />
      @if (active()) {
        <button type="button" class="mc-btn mc-btn--quiet" (click)="cleared.emit()">
          {{ i18n.t('filterPanel.clear') }}
        </button>
      }
    </div>
    @if (tags().length > 0) {
      <div class="tags" role="group" [attr.aria-label]="i18n.t('filterPanel.tags')">
        @for (tag of tags(); track tag.id) {
          <button
            type="button"
            class="tag"
            [attr.aria-pressed]="activeTagIds().has(tag.id)"
            (click)="tagToggled.emit(tag.id)"
          >
            <mc-tag-chip [tag]="tag" [plain]="true" />
          </button>
        }
      </div>
    }
    <ng-content />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 14px;
      border: 1px solid var(--mc-border-default);
      border-radius: 12px;
      background: var(--mc-bg-surface);
    }
    .row,
    .tags {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .search {
      flex: 1 1 220px;
    }
    .tag {
      min-height: 32px;
      padding: 0 12px;
      border: 1px solid var(--mc-border-default);
      border-radius: 999px;
    }
    .tag:hover {
      background: var(--mc-bg-hover);
    }
    .tag[aria-pressed='true'] {
      border-color: var(--mc-accent-primary);
      background: var(--mc-bg-selected);
    }
  `,
})
export class FilterPanelComponent {
  protected readonly i18n = inject(I18nService);

  readonly query = model('');
  readonly searchPlaceholder = input.required<string>();
  readonly tags = input<readonly Tag[]>([]);
  readonly activeTagIds = input<ReadonlySet<string>>(new Set());
  /** Shows "Quitar filtros". */
  readonly active = input(false);
  readonly tagToggled = output<string>();
  readonly cleared = output<void>();
}
