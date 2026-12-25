import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: `trash-bar` is the only anchor that always exists; the rows and their
//      buttons are missing while the trash is empty, so those steps can be skipped.
export const TRASH_TUTORIAL: TutorialDefinition = {
  id: 'trash',
  pageId: 'trash',
  steps: [
    {
      anchorSelector: '[data-tutorial="trash-bar"]',
      titleKey: 'trash.tutorial.appears.title',
      bodyKey: 'trash.tutorial.appears.body',
    },
    {
      anchorSelector: '[data-tutorial="trash-search"]',
      titleKey: 'trash.tutorial.search.title',
      bodyKey: 'trash.tutorial.search.body',
      action: { event: 'click', icon: 'magnifying-glass' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="trash-filter"]',
      titleKey: 'trash.tutorial.filter.title',
      bodyKey: 'trash.tutorial.filter.body',
      action: { event: 'click', icon: 'funnel' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="trash-row-view"]',
      titleKey: 'trash.tutorial.view.title',
      bodyKey: 'trash.tutorial.view.body',
      action: { event: 'click', icon: 'eye' },
      skipIfMissing: true,
      moreDetail: { bodyKey: 'trash.tutorial.view.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="trash-row-restore"]',
      skipIfMissing: true,
      titleKey: 'trash.tutorial.restore.title',
      bodyKey: 'trash.tutorial.restore.body',
      tier: 'avanzado',
    },
    {
      anchorSelector: '[data-tutorial="trash-row-purge"]',
      titleKey: 'trash.tutorial.purge.title',
      bodyKey: 'trash.tutorial.purge.body',
      action: { event: 'click', icon: 'trash' },
      tier: 'avanzado',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="trash-empty-all"]',
      titleKey: 'trash.tutorial.emptyAll.title',
      bodyKey: 'trash.tutorial.emptyAll.body',
      action: { event: 'click', icon: 'broom' },
      tier: 'avanzado',
      skipIfMissing: true,
    },
  ],
};

export function registerTrashTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(TRASH_TUTORIAL, { autoStartIfUnseen: true });
  inject(DestroyRef).onDestroy(dispose);
}
