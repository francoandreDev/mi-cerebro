import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: independent from creating and editing a writing (`writings.tutorial.ts`).
export const WRITINGS_LIBRARY_TUTORIAL: TutorialDefinition = {
  id: 'writings-library',
  pageId: 'writings',
  labelKey: 'writings.tutorial.flow.library',
  steps: [
    {
      anchorSelector: '[data-tutorial="writings-continue"]',
      titleKey: 'writings.tutorial.library.continue.title',
      bodyKey: 'writings.tutorial.library.continue.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="writings-library-search"]',
      titleKey: 'writings.tutorial.library.search.title',
      bodyKey: 'writings.tutorial.library.search.body',
      action: { event: 'click', icon: 'magnifying-glass' },
    },
    {
      anchorSelector: '[data-tutorial="writings-library-more"]',
      titleKey: 'writings.tutorial.library.view.title',
      bodyKey: 'writings.tutorial.library.view.body',
      action: { event: 'click', icon: 'squares-four' },
    },
    {
      anchorSelector: '[data-tutorial="writings-library-more"]',
      titleKey: 'writings.tutorial.library.group.title',
      bodyKey: 'writings.tutorial.library.group.body',
      moreDetail: { bodyKey: 'writings.tutorial.library.group.moreDetail' },
    },
  ],
};

export function registerWritingsLibraryTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(WRITINGS_LIBRARY_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
