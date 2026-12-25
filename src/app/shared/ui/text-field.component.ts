import type { ElementRef } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import { IconComponent } from '@shared/icon/icon.component';
import type { IconName } from '@shared/icon/icons.data';

// why: the boards use one field for both jobs — search (magnifier, filters as
//      you type) and quick add (plus, Enter creates) — only the icon differs.
@Component({
  selector: 'mc-text-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // why: a static placeholder also lands on the host element, and then
  //      getByPlaceholder() matches both the host and the real input.
  host: { '[attr.placeholder]': 'null' },
  imports: [IconComponent],
  template: `
    <div class="field">
      <mc-icon [name]="icon()" />
      <input
        #control
        type="text"
        autocomplete="off"
        [value]="value()"
        [placeholder]="placeholder()"
        [disabled]="disabled()"
        [attr.aria-label]="label() || placeholder()"
        (input)="value.set(control.value)"
        (keydown.enter)="onEnter($event)"
        (keydown.escape)="onEscape($event)"
      />
      @if (clearable() && value()) {
        <button
          type="button"
          class="clear"
          [attr.aria-label]="i18n.t('shell.search.clear')"
          (click)="clear()"
        >
          <mc-icon name="x" />
        </button>
      }
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }
    .field {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: var(--mc-field-height, 40px);
      padding: 0 12px;
      border: 1px solid var(--mc-border-default);
      border-radius: var(--mc-radius-md);
      background: var(--mc-bg-surface);
      color: var(--mc-fg-muted);
    }
    .field:focus-within {
      border-color: var(--mc-accent-primary);
      box-shadow: 0 0 0 2px var(--mc-focus-ring);
    }
    .field > mc-icon {
      font-size: 16px;
    }
    input {
      flex: 1;
      min-width: 0;
      align-self: stretch;
      padding: 0;
      border: 0;
      outline: none;
      box-shadow: none;
      background: transparent;
      color: var(--mc-fg-primary);
      font-size: 14px;
      text-overflow: ellipsis;
    }
    input::placeholder {
      color: var(--mc-fg-muted);
    }
    .clear {
      display: grid;
      place-items: center;
      flex: none;
      width: 28px;
      height: 28px;
      margin-right: -6px;
      color: inherit;
      font-size: 14px;
    }
    .clear:hover {
      color: var(--mc-fg-primary);
    }
    @media (max-width: 640px) {
      /* why: iOS and Android zoom the page when a focused field is under 16px. */
      input {
        font-size: 16px;
      }
    }
  `,
})
export class TextFieldComponent {
  protected readonly i18n = inject(I18nService);
  private readonly control = viewChild.required<ElementRef<HTMLInputElement>>('control');

  readonly value = model('');
  readonly placeholder = input.required<string>();
  readonly label = input('');
  readonly icon = input<IconName>('magnifying-glass');
  readonly clearable = input(true);
  readonly disabled = input(false);
  /** Enter, with the current text (not trimmed). */
  readonly submitted = output<string>();

  focus(): void {
    this.control().nativeElement.focus();
  }

  protected clear(): void {
    this.value.set('');
    this.focus();
  }

  protected onEnter(event: Event): void {
    if ((event as KeyboardEvent).isComposing) return;
    event.preventDefault();
    this.submitted.emit(this.value());
  }

  protected onEscape(event: Event): void {
    if (!this.clearable() || !this.value()) return;
    event.preventDefault();
    event.stopPropagation();
    this.value.set('');
  }
}
