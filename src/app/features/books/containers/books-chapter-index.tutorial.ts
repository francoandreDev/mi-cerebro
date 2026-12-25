import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

export const BOOKS_CHAPTER_INDEX_TUTORIAL: TutorialDefinition = {
  id: 'books-chapter-index',
  pageId: 'books',
  labelKey: 'books.tutorial.flow.chapterIndex',
  steps: [
    {
      anchorSelector: '[data-tutorial="books-index-add"]',
      titleKey: 'books.tutorial.chapterIndex.add.title',
      bodyKey: 'books.tutorial.chapterIndex.add.body',
      action: { event: 'click', icon: 'plus' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="books-index-actions"]',
      titleKey: 'books.tutorial.chapterIndex.actions.title',
      bodyKey: 'books.tutorial.chapterIndex.actions.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="books-open-cover"]',
      titleKey: 'books.tutorial.chapterIndex.cover.title',
      bodyKey: 'books.tutorial.chapterIndex.cover.body',
      skipIfMissing: true,
    },
  ],
};

export function registerBooksChapterIndexTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(BOOKS_CHAPTER_INDEX_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
