import { Directive, ElementRef, afterNextRender, inject } from '@angular/core';

// why: `position: fixed` is not enough for the editor's dialogs and side
//      panels — inside the book reader an ancestor carries a `transform`, which
//      makes it the containing block and drags them along with the page turns.
@Directive({
  selector: '[mcTopLayer]',
  host: { popover: 'manual' },
})
export class TopLayerDirective {
  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterNextRender(() => el.showPopover?.());
  }
}
