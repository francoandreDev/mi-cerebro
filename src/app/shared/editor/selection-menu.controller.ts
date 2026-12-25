// Decides when the selection menu shows: only for a settled, non-empty
// selection, and only while focus stays in the text or in the menu itself.

import { signal } from '@angular/core';
import type { Editor } from '@tiptap/core';

import { clippingAncestors, selectionAnchor, visibleArea } from './editor-selection.utils';
import type { FloatingAnchor, FloatingBox } from './floating.utils';

export interface SelectionMenuHost {
  readonly editor: () => Editor | null;
  readonly text: () => HTMLElement;
  readonly hasActions: () => boolean;
}

const inMenu = (target: EventTarget | null): boolean =>
  target instanceof Element && target.closest('mc-bubble-menu') !== null;

export class SelectionMenuController {
  readonly open = signal(false);
  readonly hasSelection = signal(false);
  private dragging = false;
  private clippers: readonly HTMLElement[] | null = null;

  constructor(private readonly host: SelectionMenuHost) {}

  close(): void {
    this.open.set(false);
  }

  contains(target: EventTarget | null): boolean {
    return target instanceof Node && this.host.text().contains(target);
  }

  onSelection(ed: Editor): void {
    // why: Ctrl+A over a blank document is a non-empty selection of nothing.
    const { from, to } = ed.state.selection;
    const selected = ed.state.doc.textBetween(from, to, '', ' ').length > 0;
    this.hasSelection.set(selected);
    this.open.set(selected && !this.dragging && this.host.hasActions());
  }

  /** Returns true when the press lands outside both the text and the menu. */
  onMouseDown(target: EventTarget | null): boolean {
    if (this.contains(target)) {
      // why: hide the menu while the user is actively dragging a selection;
      //      it would otherwise flicker on every range update.
      this.dragging = true;
      this.close();
      return false;
    }
    if (inMenu(target)) return false;
    this.close();
    return true;
  }

  onMouseUp(): void {
    if (!this.dragging) return;
    this.dragging = false;
    const ed = this.host.editor();
    if (ed) this.onSelection(ed);
  }

  onFocusIn(target: EventTarget | null): void {
    if (this.open() && !this.contains(target) && !inMenu(target)) this.close();
  }

  clip(): FloatingBox {
    this.clippers ??= clippingAncestors(this.host.text());
    return visibleArea(this.clippers);
  }

  anchor(): FloatingAnchor | null {
    const ed = this.host.editor();
    return ed ? selectionAnchor(ed, this.clip()) : null;
  }
}
