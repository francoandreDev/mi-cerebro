// Floating menu anchored to the current text selection — the editor's only
// always-at-hand formatting UI. Purely presentational: the host editor decides
// when it shows and runs whatever action it reports.

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { IconComponent } from '@shared/icon/icon.component';

import {
  ACTION_LABELS,
  isActionActive,
  selectionMenuFor,
  type SelectionAction,
  type SelectionMenuPreset,
} from './bubble-menu.actions';
import type { EditorFormatState } from './editor-handle.types';
import { HighlightSwatchesComponent } from './highlight-swatches.component';

const PANEL_HEIGHT_ESTIMATE = 260;

@Component({
  selector: 'mc-bubble-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, HighlightSwatchesComponent],
  templateUrl: './bubble-menu.component.html',
  styleUrl: './bubble-menu.component.scss',
  host: {
    // why: pressing a button must not blur the editor, or the browser drops
    //      the visible selection the action is about to apply to.
    '(mousedown)': '$event.preventDefault()',
  },
})
export class BubbleMenuComponent {
  readonly state = input.required<EditorFormatState>();
  readonly preset = input<SelectionMenuPreset>('default');
  readonly editable = input<boolean>(true);
  readonly comments = input<boolean>(false);
  readonly proposing = input<boolean>(false);
  readonly action = output<SelectionAction>();
  readonly pickHighlight = output<string | null>();

  protected readonly open = signal<'more' | 'highlight' | null>(null);
  protected readonly openUp = signal(false);
  protected readonly menu = computed(() =>
    selectionMenuFor(this.preset(), {
      editable: this.editable(),
      comments: this.comments(),
      proposing: this.proposing(),
    }),
  );

  private readonly i18n = inject(I18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected label(action: SelectionAction): string {
    return this.t(ACTION_LABELS[action]);
  }

  protected glyph(action: SelectionAction): string {
    if (action === 'bold') return 'B';
    if (action === 'italic') return 'I';
    return this.label(action);
  }

  // why: comment/propose/link start something, they are not on/off states.
  protected pressed(action: SelectionAction): boolean | null {
    if (action === 'comment' || action === 'propose' || action === 'link') return null;
    return isActionActive(action, this.state());
  }

  protected run(action: SelectionAction): void {
    if (action === 'highlight') return this.toggle('highlight');
    this.open.set(null);
    this.action.emit(action);
  }

  protected toggle(panel: 'more' | 'highlight'): void {
    const bottom = this.host.nativeElement.querySelector('.bar')?.getBoundingClientRect().bottom;
    this.openUp.set((bottom ?? 0) + PANEL_HEIGHT_ESTIMATE > window.innerHeight);
    this.open.update((v) => (v === panel ? null : panel));
  }

  protected onHighlight(color: string | null): void {
    this.open.set(null);
    this.pickHighlight.emit(color);
  }

  focusFirst(): void {
    this.host.nativeElement.querySelector<HTMLElement>('.bar button')?.focus();
  }

  protected onArrow(event: Event, delta: 1 | -1): void {
    const buttons = Array.from(
      this.host.nativeElement.querySelectorAll<HTMLButtonElement>('button'),
    );
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    event.preventDefault();
    buttons[(i + delta + buttons.length) % buttons.length]?.focus();
  }
}
