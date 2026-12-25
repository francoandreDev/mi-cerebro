import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import type { Tag } from '@core/tags/tag.types';

import type { WritingSummary } from '../models/writing.types';
import type { WritingGroup, WritingView } from '../services/writing-library';
import { WritingCardComponent } from './writing-card.component';
import { WritingRowComponent } from './writing-row.component';
import { WritingSpineComponent } from './writing-spine.component';

// The library itself: cards, spines on a shelf or rows, optionally split in groups.
@Component({
  selector: 'mc-writings-collection',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WritingCardComponent, WritingRowComponent, WritingSpineComponent],
  template: `
    @for (group of groups(); track group.key) {
      @if (group.label) {
        <h2 class="mc-section-title">
          {{ group.label }} <span class="mc-count">{{ group.items.length }}</span>
        </h2>
      }
      <div [class]="view()">
        @for (w of group.items; track w.id) {
          @switch (view()) {
            @case ('shelf') {
              <mc-writing-spine [writing]="w" (open)="open.emit(w)" />
            }
            @case ('list') {
              <mc-writing-row
                [writing]="w"
                [availableTags]="availableTags()"
                (open)="open.emit(w)"
                (remove)="remove.emit(w)"
              />
            }
            @default {
              <mc-writing-card [writing]="w" (open)="open.emit(w)" (remove)="remove.emit(w)" />
            }
          }
        }
      </div>
    }
  `,
  styleUrl: './writings-collection.component.css',
})
export class WritingsCollectionComponent {
  readonly groups = input.required<readonly WritingGroup[]>();
  readonly view = input.required<WritingView>();
  readonly availableTags = input.required<readonly Tag[]>();
  readonly open = output<WritingSummary>();
  readonly remove = output<WritingSummary>();
}
