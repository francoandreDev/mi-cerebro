import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: both shortcuts act on a text selection, whose menu is not in the page until
//      there is one: the steps point at the text and wait for the key.
export const BOOKS_COLLAB_TUTORIAL: TutorialDefinition = {
  id: 'books-collab',
  pageId: 'books',
  labelKey: 'books.tutorial.flow.collab',
  steps: [
    {
      anchorSelector: '[data-tutorial="books-reader-pane"]',
      titleKey: 'books.tutorial.collab.comment.title',
      bodyKey: 'books.tutorial.collab.comment.body',
      action: { event: 'keydown', key: 'c', altKey: true, icon: 'chat-circle' },
    },
    {
      anchorSelector: '[data-tutorial="books-reader-pane"]',
      titleKey: 'books.tutorial.collab.propose.title',
      bodyKey: 'books.tutorial.collab.propose.body',
      action: { event: 'keydown', key: 'p', altKey: true, icon: 'git-branch' },
    },
    {
      anchorSelector: '[data-tutorial="editor-more"]',
      titleKey: 'editor.tutorial.reviewMenu.title',
      bodyKey: 'editor.tutorial.reviewMenu.body',
      action: { event: 'click', icon: 'chat-circle' },
      placement: 'left',
    },
  ],
};

export function registerBooksCollabTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(BOOKS_COLLAB_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
