import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: chalk mode is a menu entry that gives no hint of what it opens. Its item and
//      its toolbar only exist after the previous gesture, hence skipIfMissing.
export const LISTS_TUTORIAL: TutorialDefinition = {
  id: 'lists',
  pageId: 'lists',
  labelKey: 'lists.tutorial.flow.essentials',
  steps: [
    {
      anchorSelector: '[data-tutorial="editor-more"]',
      titleKey: 'lists.tutorial.menu.title',
      bodyKey: 'lists.tutorial.menu.body',
      placement: 'left',
      action: { event: 'click', icon: 'plus-circle' },
    },
    {
      anchorSelector: '[data-tutorial="lists-chalk-toggle"]',
      titleKey: 'lists.tutorial.toggle.title',
      bodyKey: 'lists.tutorial.toggle.body',
      placement: 'left',
      action: { event: 'click', icon: 'paint-brush' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="lists-chalk-bar"]',
      titleKey: 'lists.tutorial.tools.title',
      bodyKey: 'lists.tutorial.tools.body',
      placement: 'bottom',
      skipIfMissing: true,
    },
  ],
};

export function registerListsTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(LISTS_TUTORIAL, { autoStartIfUnseen: true });
  inject(DestroyRef).onDestroy(dispose);
}
