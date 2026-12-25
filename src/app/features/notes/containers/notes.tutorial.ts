import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

export const NOTES_TUTORIAL: TutorialDefinition = {
  id: 'notes',
  pageId: 'notes',
  labelKey: 'notes.tutorial.flow.essentials',
  steps: [
    {
      anchorSelector: '[data-tutorial="notes-compose"]',
      titleKey: 'notes.tutorial.compose.title',
      bodyKey: 'notes.tutorial.compose.body',
      action: { event: 'keydown', key: 'Enter', icon: 'plus' },
    },
    {
      anchorSelector: '[data-tutorial="notes-wall"]',
      titleKey: 'notes.tutorial.format.title',
      bodyKey: 'notes.tutorial.format.body',
      skipIfMissing: true,
    },
    // why: the side pane only exists on wide screens with at least one note.
    {
      anchorSelector: '[data-tutorial="notes-pane"]',
      titleKey: 'notes.tutorial.pane.title',
      bodyKey: 'notes.tutorial.pane.body',
      placement: 'left',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="notes-tags"]',
      titleKey: 'notes.tutorial.tags.title',
      bodyKey: 'notes.tutorial.tags.body',
      action: { event: 'click', icon: 'tag' },
    },
    {
      anchorSelector: '[data-tutorial="notes-search"]',
      titleKey: 'notes.tutorial.search.title',
      bodyKey: 'notes.tutorial.search.body',
      action: { event: 'click', icon: 'magnifying-glass' },
    },
  ],
};

export function registerNotesTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(NOTES_TUTORIAL, { autoStartIfUnseen: true });
  inject(DestroyRef).onDestroy(dispose);
}
