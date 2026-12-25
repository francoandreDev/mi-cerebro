import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: the bookmark pin shows up on whichever paragraph the mouse is over: there is no
//      single element to point at, so that step only tells about it.
export const BOOKS_TTS_TUTORIAL: TutorialDefinition = {
  id: 'books-tts',
  pageId: 'books',
  labelKey: 'books.tutorial.flow.tts',
  steps: [
    {
      anchorSelector: '[data-tutorial="books-reader-pane"]',
      titleKey: 'books.tutorial.tts.toggle.title',
      bodyKey: 'books.tutorial.tts.toggle.body',
      action: { event: 'keydown', key: 'r', ctrlOrMeta: true, altKey: true, icon: 'play' },
    },
    {
      anchorSelector: '[data-tutorial="books-editor-tts"]',
      titleKey: 'books.tutorial.tts.controls.title',
      bodyKey: 'books.tutorial.tts.controls.body',
      action: { event: 'click', icon: 'speaker-high' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="books-reader-pane"]',
      titleKey: 'books.tutorial.tts.bookmark.title',
      bodyKey: 'books.tutorial.tts.bookmark.body',
    },
    {
      anchorSelector: '[data-tutorial="editor-more"]',
      titleKey: 'books.tutorial.tts.export.title',
      bodyKey: 'books.tutorial.tts.export.body',
      action: { event: 'click', icon: 'download-simple' },
      placement: 'left',
    },
  ],
};

export function registerBooksTtsTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(BOOKS_TTS_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
