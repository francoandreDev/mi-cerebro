import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

export const BOOKS_FOLDERS_TUTORIAL: TutorialDefinition = {
  id: 'books-folders',
  pageId: 'books',
  labelKey: 'books.tutorial.flow.folders',
  steps: [
    {
      anchorSelector: '[data-tutorial="books-options"]',
      titleKey: 'books.tutorial.folders.create.title',
      bodyKey: 'books.tutorial.folders.create.body',
      action: { event: 'click', icon: 'folder-plus' },
    },
    {
      anchorSelector: '[data-tutorial="books-shelf"]',
      titleKey: 'books.tutorial.folders.drop.title',
      bodyKey: 'books.tutorial.folders.drop.body',
      action: { event: 'dragstart', icon: 'arrows-clockwise' },
    },
    {
      anchorSelector: '[data-tutorial="books-shelf-menu"]',
      titleKey: 'books.tutorial.folders.manage.title',
      bodyKey: 'books.tutorial.folders.manage.body',
      action: { event: 'click', icon: 'dots-three-vertical' },
      skipIfMissing: true,
    },
  ],
};

export function registerBooksFoldersTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(BOOKS_FOLDERS_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
