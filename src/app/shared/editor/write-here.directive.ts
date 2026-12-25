import { Directive, input } from '@angular/core';

import type { EditorComponent } from './editor.component';

const OWN_CLICK = '.ProseMirror, textarea, input, button, a, [role="button"], [popover]';

// why: the text ends where the last line ends, but the paper goes on. Clicking the blank
//      part of it has to put the caret there, like in any word processor.
@Directive({
  selector: '[mcWriteHere]',
  host: { '(mousedown)': 'onMouseDown($event)' },
})
export class WriteHereDirective {
  readonly editor = input.required<EditorComponent | undefined>({ alias: 'mcWriteHere' });
  readonly enabled = input<boolean>(true, { alias: 'mcWriteHereEnabled' });

  protected onMouseDown(event: MouseEvent): void {
    const target = event.target;
    if (event.button !== 0 || !this.enabled() || !(target instanceof Element)) return;
    if (target.closest(OWN_CLICK)) return;
    // why: on the scrollbar the target is the box itself, past its client width.
    if (event.offsetX > target.clientWidth && target.clientWidth > 0) return;
    event.preventDefault();
    this.editor()?.focusEnd();
  }
}
