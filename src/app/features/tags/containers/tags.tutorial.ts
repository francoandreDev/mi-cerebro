import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: tags are created from the entities that use them, so this page has no "new"
//      step; what needs an existing tag lives in `tags-organize`.
export const TAGS_TUTORIAL: TutorialDefinition = {
  id: 'tags',
  pageId: 'tags',
  labelKey: 'tags.tutorial.flow.essentials',
  steps: [
    {
      anchorSelector: '[data-tutorial="tags-header"]',
      titleKey: 'tags.page.title',
      bodyKey: 'tags.tutorial.origin.body',
    },
    {
      anchorSelector: '[data-tutorial="tags-filter"]',
      titleKey: 'tags.tutorial.filter.title',
      bodyKey: 'tags.tutorial.filter.body',
      moreDetail: { bodyKey: 'tags.tutorial.filter.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="tags-row"]',
      titleKey: 'tags.tutorial.detail.title',
      bodyKey: 'tags.tutorial.detail.body',
      action: { event: 'click', selector: '[data-tutorial="tags-row"] a', icon: 'tag' },
      skipIfMissing: true,
    },
  ],
};

export function registerTagsTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(TAGS_TUTORIAL, { autoStartIfUnseen: true });
  inject(DestroyRef).onDestroy(dispose);
}
