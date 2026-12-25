import { DestroyRef, inject } from '@angular/core';

import { ShortcutsService } from '@core/shortcuts/shortcuts.service';

export interface ReminderShortcutHandlers {
  readonly add: () => void;
  readonly search: () => void;
  readonly move: (delta: number) => void;
  readonly open: () => void;
  readonly toggleDone: () => void;
  readonly remove: () => void;
}

// why: the shortcut service swallows the key, and Space is also how a focused button is
//      pressed from the keyboard — without this, no button of the page would answer to it.
const orPressButton =
  (run: () => void) =>
  (event: KeyboardEvent): void => {
    const button = (event.target as Element | null)?.closest?.('button');
    if (button) button.click();
    else run();
  };

export function registerReminderShortcuts(on: ReminderShortcutHandlers): void {
  const shortcuts = inject(ShortcutsService);
  const bindings = [
    { combo: 'n', labelKey: 'reminders.new', handler: on.add },
    { combo: '/', labelKey: 'reminders.shortcuts.search', handler: on.search },
    { combo: 'j', labelKey: 'reminders.shortcuts.next', handler: () => on.move(1) },
    { combo: 'k', labelKey: 'reminders.shortcuts.prev', handler: () => on.move(-1) },
    { combo: 'e', labelKey: 'reminders.shortcuts.open', handler: on.open },
    {
      combo: ' ',
      labelKey: 'reminders.shortcuts.toggleDone',
      handler: orPressButton(on.toggleDone),
    },
    { combo: 'Delete', labelKey: 'reminders.shortcuts.delete', handler: on.remove },
  ] as const;
  const dispose = bindings.map((b) => shortcuts.register({ ...b, scope: 'editable-safe' }));
  inject(DestroyRef).onDestroy(() => dispose.forEach((off) => off()));
}
