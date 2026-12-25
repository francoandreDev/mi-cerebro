import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

// The name of a collection, shown as a section heading and editable in place.
@Component({
  selector: 'mc-editable-title',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // why: a static placeholder also lands on the host, and getByPlaceholder() would
  //      match both elements.
  host: { '[attr.placeholder]': 'null' },
  template: `
    <h2>
      <input
        #field
        type="text"
        autocomplete="off"
        [value]="value()"
        [placeholder]="placeholder()"
        [attr.aria-label]="placeholder()"
        [readOnly]="readonly()"
        (input)="valueChange.emit(field.value)"
        (keydown.enter)="field.blur()"
      />
    </h2>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
      max-width: 100%;
      /* why: the text, not the hidden border, lines up with the page edge. */
      margin-left: -7px;
    }
    h2 {
      margin: 0;
    }
    input {
      field-sizing: content;
      box-sizing: border-box;
      min-width: 4ch;
      max-width: 100%;
      height: 36px;
      padding: 0 6px;
      border: 1px solid transparent;
      border-radius: 6px;
      background: transparent;
      color: var(--mc-fg-primary);
      font-size: 20px;
      font-weight: 700;
      text-overflow: ellipsis;
    }
    input:hover:not(:read-only) {
      border-color: var(--mc-border-default);
    }
    input::placeholder {
      color: var(--mc-fg-muted);
      font-weight: 400;
    }
  `,
})
export class EditableTitleComponent {
  readonly value = input.required<string>();
  readonly placeholder = input.required<string>();
  readonly readonly = input(false);
  readonly valueChange = output<string>();
}
