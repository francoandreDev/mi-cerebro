import { DestroyRef, inject } from '@angular/core';

import { ShortcutsService } from '@core/shortcuts/shortcuts.service';

const QUICK_ADD_SELECTOR = '[data-quick-add]';

export function focusQuickAdd(): void {
  const marked = document.querySelector<HTMLElement>(QUICK_ADD_SELECTOR);
  // why: on mc-text-field the attribute lands on the host, which isn't focusable.
  const el = marked?.matches('input, textarea') ? marked : marked?.querySelector('input');
  if (!el) return;
  el.focus();
  el.scrollIntoView?.({ block: 'nearest' });
}

// why: every entity page creates differently (typewriter, chalkboard, garden…), so the one
//      thing they can share is the gesture: `N` jumps to that page's add field, like Reminders
//      and Music already did. Call from a constructor (needs an injection context).
export function registerQuickAddShortcut(pageScope: string): void {
  const shortcuts = inject(ShortcutsService);
  const unregister = shortcuts.register({
    combo: 'n',
    scope: 'editable-safe',
    labelKey: 'shortcuts.quickAdd',
    pageScope,
    handler: focusQuickAdd,
  });
  inject(DestroyRef).onDestroy(unregister);
}
