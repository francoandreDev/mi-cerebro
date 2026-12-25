import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: its own flow because /variants/merge is a separate page. It shares the
//      `variants` pageId (routePageId only looks at the first URL segment) and
//      is registered by MergeContainer, the only place where its anchors exist.
export const VARIANTS_MERGE_TUTORIAL: TutorialDefinition = {
  id: 'variants-merge',
  pageId: 'variants',
  labelKey: 'merge.tutorial.flow.merge',
  steps: [
    {
      anchorSelector: '[data-tutorial="merge-selector-bar"]',
      titleKey: 'merge.tutorial.selector.title',
      bodyKey: 'merge.tutorial.selector.body',
    },
    {
      anchorSelector: '[data-tutorial="merge-swap"]',
      titleKey: 'merge.tutorial.swap.title',
      bodyKey: 'merge.tutorial.swap.body',
      action: { event: 'click' },
    },
    {
      anchorSelector: '[data-tutorial="merge-bulk-from"]',
      titleKey: 'merge.tutorial.bulk.title',
      bodyKey: 'merge.tutorial.bulk.body',
      action: { event: 'click' },
    },
    {
      anchorSelector: '[data-tutorial="merge-file-choice"]',
      titleKey: 'merge.tutorial.fileChoice.title',
      bodyKey: 'merge.tutorial.fileChoice.body',
      action: { event: 'click', selector: '[data-tutorial="merge-file-choice"] button' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="merge-apply"]',
      titleKey: 'merge.tutorial.apply.title',
      bodyKey: 'merge.tutorial.apply.body',
      action: { event: 'click', icon: 'check' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="merge-retry"]',
      titleKey: 'merge.tutorial.retry.title',
      bodyKey: 'merge.tutorial.retry.body',
      action: { event: 'click' },
      skipIfMissing: true,
      tier: 'avanzado',
    },
  ],
};

export function registerVariantsMergeTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(VARIANTS_MERGE_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
