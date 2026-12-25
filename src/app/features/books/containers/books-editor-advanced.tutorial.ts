import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: formatting lives in the menu of a text selection, which does not exist until
//      there is one: that step points at the text. The items of "Más" are only in the
//      page while the menu is open, so their steps come after opening it and are
//      skipped otherwise.
export const BOOKS_EDITOR_ADVANCED_TUTORIAL: TutorialDefinition = {
  id: 'books-editor-advanced',
  pageId: 'books',
  labelKey: 'books.tutorial.flow.editorAdvanced',
  steps: [
    {
      anchorSelector: '[data-tutorial="books-reader-pane"]',
      titleKey: 'books.tutorial.editorAdvanced.format.title',
      bodyKey: 'books.tutorial.editorAdvanced.format.body',
    },
    {
      anchorSelector: '[data-tutorial="editor-more"]',
      titleKey: 'editor.tutorial.more.title',
      bodyKey: 'editor.tutorial.more.body',
      action: { event: 'click', icon: 'plus-circle' },
      placement: 'left',
    },
    {
      anchorSelector: '[data-tutorial="editor-toolbar-structure"]',
      titleKey: 'books.tutorial.editorAdvanced.sceneBreak.title',
      bodyKey: 'books.tutorial.editorAdvanced.sceneBreak.body',
      placement: 'left',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="editor-toolbar-insert-image"]',
      titleKey: 'books.tutorial.editorAdvanced.image.title',
      bodyKey: 'books.tutorial.editorAdvanced.image.body',
      placement: 'left',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="editor-toolbar-typewriter"]',
      titleKey: 'books.tutorial.editorAdvanced.typewriter.title',
      bodyKey: 'books.tutorial.editorAdvanced.typewriter.body',
      placement: 'left',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="books-editor-stats"]',
      titleKey: 'books.tutorial.editorAdvanced.stats.title',
      bodyKey: 'books.tutorial.editorAdvanced.stats.body',
      action: { event: 'click', icon: 'chart-line' },
      skipIfMissing: true,
    },
  ],
};

export function registerBooksEditorAdvancedTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(BOOKS_EDITOR_ADVANCED_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
