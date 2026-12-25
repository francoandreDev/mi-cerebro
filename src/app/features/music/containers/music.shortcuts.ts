import { DestroyRef, inject } from '@angular/core';

import { ShortcutsService } from '@core/shortcuts/shortcuts.service';
import type { ShortcutBinding } from '@core/shortcuts/shortcuts.types';

export interface MusicShortcutHandlers {
  readonly togglePlay: () => void;
  readonly newPlaylist: () => void;
  readonly focusSearch: () => void;
  readonly togglePlaylistsView: () => void;
}

// why: the shortcut service claims Space for the whole page, which would leave a
//      keyboard user unable to press the button they are standing on.
const pressOrToggle = (event: KeyboardEvent, toggle: () => void): void => {
  const target = event.target;
  const control =
    target instanceof HTMLElement && target.matches(':focus-visible')
      ? target.closest<HTMLElement>('button, a, summary')
      : null;
  if (control) control.click();
  else toggle();
};

export const registerMusicShortcuts = (handlers: MusicShortcutHandlers): void => {
  const shortcuts = inject(ShortcutsService);
  const destroyRef = inject(DestroyRef);
  const bindings: ShortcutBinding[] = [
    {
      combo: ' ',
      labelKey: 'music.shortcuts.playPause',
      scope: 'editable-safe',
      handler: (event) => pressOrToggle(event, handlers.togglePlay),
    },
    {
      combo: 'n',
      labelKey: 'music.shortcuts.newPlaylist',
      scope: 'editable-safe',
      handler: handlers.newPlaylist,
    },
    {
      combo: '/',
      labelKey: 'music.shortcuts.focusSearch',
      scope: 'editable-safe',
      handler: handlers.focusSearch,
    },
    {
      combo: 'p',
      labelKey: 'music.shortcuts.togglePlaylistsView',
      scope: 'editable-safe',
      handler: handlers.togglePlaylistsView,
    },
  ];
  const unsubs = bindings.map((b) => shortcuts.register(b));
  destroyRef.onDestroy(() => unsubs.forEach((u) => u()));
};
