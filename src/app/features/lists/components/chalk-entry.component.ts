import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  afterNextRender,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
  type ElementRef,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { Tag } from '@core/tags/tag.types';
import { IconComponent } from '@shared/icon/icon.component';
import { McShortDatePipe } from '@shared/pipes/mc-date.pipe';

import type { ListSummary } from '../models/list.types';
import { HighlightTextComponent } from './highlight-text.component';

// One list on the board. The title opens it; items can be added without leaving.
@Component({
  selector: 'mc-chalk-entry',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HighlightTextComponent, IconComponent, McShortDatePipe],
  templateUrl: './chalk-entry.component.html',
  styleUrl: './chalk-entry.component.css',
  host: { 'data-tutorial': 'lists-shelf-entry' },
})
export class ChalkEntryComponent {
  readonly list = input.required<ListSummary>();
  readonly availableTags = input.required<readonly Tag[]>();
  readonly query = input('');
  readonly open = output<void>();
  readonly remove = output<void>();
  readonly addItem = output<string>();

  private readonly i18n = inject(I18nService);
  private readonly injector = inject(Injector);
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  private readonly trigger = viewChild<ElementRef<HTMLButtonElement>>('trigger');

  protected readonly adding = signal(false);
  protected readonly title = computed(
    () => this.list().title || this.i18n.t('lists.untitledTitle'),
  );
  protected readonly shownTags = computed(() =>
    this.availableTags().filter((tag) => this.list().tags.includes(tag.id)),
  );
  protected readonly extraCount = computed(
    () => this.list().itemCount - this.list().previewItems.length,
  );
  protected readonly moreLabel = computed(() =>
    this.i18n.t('lists.board.moreItems').replace('{count}', String(this.extraCount())),
  );
  protected readonly openLabel = computed(() => this.withTitle('lists.board.openAria'));
  protected readonly deleteLabel = computed(() => this.withTitle('lists.board.deleteAria'));
  protected readonly addLabel = computed(() => this.withTitle('lists.board.addItemAria'));

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected startAdding(): void {
    this.adding.set(true);
    this.focusNext(() => this.field());
  }

  // why: the field stays open after Enter — lists are usually filled several at a time.
  protected onSubmit(field: HTMLInputElement, event: Event): void {
    if ((event as KeyboardEvent).isComposing) return;
    event.preventDefault();
    const text = field.value.trim();
    if (!text) return this.adding.set(false);
    field.value = '';
    this.addItem.emit(text);
  }

  protected onCancel(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.adding.set(false);
    this.focusNext(() => this.trigger());
  }

  // why: clicking elsewhere must not lose what was typed.
  protected onBlur(field: HTMLInputElement): void {
    if (!this.adding()) return;
    const text = field.value.trim();
    field.value = '';
    this.adding.set(false);
    if (text) this.addItem.emit(text);
  }

  private focusNext(target: () => ElementRef<HTMLElement> | undefined): void {
    afterNextRender(() => target()?.nativeElement.focus(), { injector: this.injector });
  }

  private withTitle(key: TranslationKey): string {
    return this.i18n.t(key).replace('{title}', this.title());
  }
}
