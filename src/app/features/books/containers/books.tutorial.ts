import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: the reader lives on another route (/books/:id/:chapterId) that needs a book to
//      exist, so its steps are skipped when their anchor is not on screen.
export const BOOKS_TUTORIAL: TutorialDefinition = {
  id: 'books',
  pageId: 'books',
  labelKey: 'books.tutorial.flow.essentials',
  steps: [
    {
      anchorSelector: '[data-tutorial="books-new"]',
      titleKey: 'books.tutorial.create.title',
      bodyKey: 'books.tutorial.create.body',
      action: { event: 'click', icon: 'plus' },
    },
    {
      anchorSelector: '[data-tutorial="books-shelf"]',
      titleKey: 'books.tutorial.organize.title',
      bodyKey: 'books.tutorial.organize.body',
      action: { event: 'dragstart', icon: 'arrows-clockwise' },
    },
    {
      anchorSelector: '[data-tutorial="books-modes"]',
      titleKey: 'books.tutorial.modes.title',
      bodyKey: 'books.tutorial.modes.body',
      action: { event: 'click', icon: 'rows' },
      moreDetail: { bodyKey: 'books.tutorial.modes.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="books-options"]',
      titleKey: 'books.tutorial.options.title',
      bodyKey: 'books.tutorial.options.body',
      action: { event: 'click', icon: 'dots-three-vertical' },
      tier: 'avanzado',
    },
    {
      anchorSelector: '[data-tutorial="books-catalog"]',
      titleKey: 'books.tutorial.catalog.title',
      bodyKey: 'books.tutorial.catalog.body',
      tier: 'avanzado',
    },
    {
      anchorSelector: '[data-tutorial="books-shelf"]',
      titleKey: 'books.tutorial.open.title',
      bodyKey: 'books.tutorial.open.body',
      action: { event: 'click', icon: 'arrow-square-out' },
      moreDetail: { bodyKey: 'books.tutorial.open.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="books-reader-nav"]',
      titleKey: 'books.tutorial.readerPaging.title',
      bodyKey: 'books.tutorial.readerPaging.body',
      action: { event: 'keydown', key: 'pagedown', icon: 'arrow-down' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="books-reader-nav"]',
      titleKey: 'books.tutorial.readerChapterNav.title',
      bodyKey: 'books.tutorial.readerChapterNav.body',
      action: { event: 'keydown', key: 'arrowright', altKey: true, icon: 'arrow-right' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="books-reader-pane"]',
      titleKey: 'books.tutorial.readerFocus.title',
      bodyKey: 'books.tutorial.readerFocus.body',
      action: { event: 'keydown', key: '.', ctrlOrMeta: true, icon: 'eye' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="books-reader-toc"]',
      titleKey: 'books.tutorial.readerToc.title',
      bodyKey: 'books.tutorial.readerToc.body',
      action: { event: 'click', icon: 'list-bullets' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="books-editor-draw"]',
      titleKey: 'books.tutorial.readerDraw.title',
      bodyKey: 'books.tutorial.readerDraw.body',
      action: { event: 'click', icon: 'pencil-simple' },
      tier: 'avanzado',
      skipIfMissing: true,
    },
  ],
};

export function registerBooksTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(BOOKS_TUTORIAL, { autoStartIfUnseen: true });
  inject(DestroyRef).onDestroy(dispose);
}
