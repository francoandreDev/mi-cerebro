import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import { IconComponent } from '@shared/icon/icon.component';
import { McShortDatePipe } from '@shared/pipes/mc-date.pipe';

import type { WritingSummary } from '../models/writing.types';
import { wordsLabel } from './words-label';

@Component({
  selector: 'mc-writing-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, McShortDatePipe],
  template: `
    <h2>
      <button type="button" class="open" [attr.aria-label]="openLabel()" (click)="open.emit()">
        {{ title() }}
      </button>
    </h2>
    <p>{{ writing().preview || i18n.t('writings.shelf.cardEmpty') }}</p>
    <footer>
      <span>{{ words() }}</span>
      <time [attr.datetime]="writing().updatedAt">{{
        writing().updatedAt | mcShortDate: 'day'
      }}</time>
    </footer>
    <button type="button" class="delete" [attr.aria-label]="deleteLabel()" (click)="remove.emit()">
      <mc-icon name="trash" />
    </button>
  `,
  styleUrl: './writing-card.component.css',
  host: { class: 'mc-panel' },
})
export class WritingCardComponent {
  readonly writing = input.required<WritingSummary>();
  readonly open = output<void>();
  readonly remove = output<void>();

  protected readonly i18n = inject(I18nService);
  protected readonly title = computed(
    () => this.writing().title || this.i18n.t('writings.untitledTitle'),
  );
  protected readonly words = computed(() => wordsLabel(this.writing().wordCount, this.i18n));
  protected readonly openLabel = computed(() =>
    this.i18n.t('writings.shelf.openAria', { title: this.title() }),
  );
  protected readonly deleteLabel = computed(() =>
    this.i18n.t('writings.shelf.deleteAria', { title: this.title() }),
  );
}
