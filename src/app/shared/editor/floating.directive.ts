import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

import { placeFloating, type FloatingAnchor, type FloatingSide } from './floating.utils';

export type FloatingAnchorFn = () => FloatingAnchor | null;

// why: rendered in the browser's top layer (popover="manual") because the book
//      reader paginates with `overflow: hidden` + `transform` + CSS columns —
//      any in-flow absolute box gets clipped, or fragmented into a column. The
//      frame loop follows the text through scrolls, page turns and typing
//      without having to know which of those is happening.
@Directive({
  selector: '[mcFloating]',
  host: { popover: 'manual', class: 'mc-floating' },
})
export class FloatingDirective {
  readonly mcFloating = input.required<FloatingAnchorFn>();
  readonly mcFloatingSide = input<FloatingSide>('above');

  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private frame = 0;

  constructor() {
    afterNextRender(() => {
      this.el.showPopover?.();
      this.follow();
    });
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }

  private readonly follow = (): void => {
    this.place();
    this.frame = requestAnimationFrame(this.follow);
  };

  private place(): void {
    const anchor = this.mcFloating()();
    const style = this.el.style;
    if (!anchor) {
      style.visibility = 'hidden';
      return;
    }
    const placement = placeFloating(
      anchor,
      { width: this.el.offsetWidth, height: this.el.offsetHeight },
      { width: document.documentElement.clientWidth, height: window.innerHeight },
      this.mcFloatingSide(),
    );
    const top = `${Math.round(placement.top)}px`;
    const left = `${Math.round(placement.left)}px`;
    const visibility = placement.visible ? 'visible' : 'hidden';
    if (style.top !== top) style.top = top;
    if (style.left !== left) style.left = left;
    if (style.visibility !== visibility) style.visibility = visibility;
  }
}
