import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { DomSanitizer, type SafeHtml } from '@angular/platform-browser';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { Tag } from '@core/tags/tag.types';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';
import { TagChipComponent } from '@shared/tags/tag-chip.component';
import { CheckButtonComponent } from '@shared/ui/check-button.component';

import type { Bucket, BucketedTask } from '../services/task-buckets';
import { PLANT_GLYPHS } from './plant-glyphs';

const BUCKETS: readonly Bucket[] = ['today', 'week', 'backlog'];

// One task of the garden (a card) or of the list (a row): same content and
// actions, only the layout changes.
@Component({
  selector: 'mc-plant-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CheckButtonComponent, MenuButtonComponent, TagChipComponent],
  templateUrl: './plant-card.component.html',
  styleUrl: './plant-card.component.css',
  host: { '[class.is-row]': 'row()', '(keydown)': 'onKey($event)' },
})
export class PlantCardComponent {
  readonly entry = input.required<BucketedTask>();
  /** Display title, already falling back to "Sin título". */
  readonly title = input.required<string>();
  /** Short due date; empty when the task has none. */
  readonly due = input<string>('');
  readonly tag = input<Tag | null>(null);
  readonly tagColor = input<string>('');
  readonly wiltDays = input<number>(0);
  readonly canWater = input<boolean>(false);
  readonly row = input<boolean>(false);
  readonly focused = input<boolean>(false);
  readonly lifted = input<boolean>(false);
  readonly justSprouted = input<boolean>(false);
  readonly watered = input<boolean>(false);
  readonly emerging = input<boolean>(false);

  readonly open = output<void>();
  readonly harvest = output<void>();
  readonly water = output<void>();
  readonly remove = output<void>();
  readonly transplant = output<Bucket>();

  private readonly i18n = inject(I18nService);
  private readonly sanitizer = inject(DomSanitizer);

  protected readonly bloom = computed(() => this.entry().bucket === 'today');
  protected readonly wilting = computed(() => this.bloom() && this.wiltDays() > 0);
  protected readonly glyph = computed<SafeHtml>(() =>
    this.sanitizer.bypassSecurityTrustHtml(PLANT_GLYPHS[this.wilting() ? 'wilted' : 'bloom']),
  );

  protected readonly actions = computed<readonly MenuOption[]>(() => [
    ...BUCKETS.filter((b) => b !== this.entry().bucket).map((b) => ({
      key: b,
      label: this.t('tasks.card.moveTo', { bucket: this.t(`tasks.board.bucket.${b}.title`) }),
    })),
    { key: 'water', label: this.t('tasks.card.water'), disabled: !this.canWater() },
    {
      key: 'remove',
      label: this.t('tasks.delete'),
      icon: 'trash',
      danger: true,
      separator: true,
    },
  ]);

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected onAction(key: string): void {
    if (key === 'water') this.water.emit();
    else if (key === 'remove') this.remove.emit();
    else this.transplant.emit(key as Bucket);
  }

  protected onKey(event: KeyboardEvent): void {
    if (!event.shiftKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = BUCKETS[BUCKETS.indexOf(this.entry().bucket) + step];
    if (!next) return;
    event.preventDefault();
    this.transplant.emit(next);
  }
}
