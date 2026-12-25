import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

export const VARIANTS_TUTORIAL: TutorialDefinition = {
  id: 'variants',
  pageId: 'variants',
  labelKey: 'variants.tutorial.flow.essentials',
  steps: [
    {
      anchorSelector: '[data-tutorial="variants-map"]',
      titleKey: 'variants.tutorial.map.title',
      bodyKey: 'variants.tutorial.map.body',
      placement: 'bottom',
    },
    {
      anchorSelector: '[data-tutorial="variants-create"]',
      titleKey: 'variants.tutorial.create.title',
      bodyKey: 'variants.tutorial.create.body',
      placement: 'bottom',
      moreDetail: { bodyKey: 'variants.tutorial.create.moreDetail' },
    },
    {
      // why: these buttons only exist once there is a second variant.
      anchorSelector: '[data-tutorial="variants-switch"]',
      titleKey: 'variants.tutorial.switch.title',
      bodyKey: 'variants.tutorial.switch.body',
      placement: 'top',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="variants-compare"]',
      titleKey: 'variants.tutorial.compare.title',
      bodyKey: 'variants.tutorial.compare.body',
      placement: 'top',
      skipIfMissing: true,
    },
  ],
};

// why: same id as the old "drawer" flow, so whoever already saw it is not asked again.
export const VARIANTS_MANAGE_TUTORIAL: TutorialDefinition = {
  id: 'variants-drawer',
  pageId: 'variants',
  labelKey: 'variants.tutorial.flow.manage',
  steps: [
    {
      anchorSelector: '[data-tutorial="variants-more"]',
      titleKey: 'variants.tutorial.more.title',
      bodyKey: 'variants.tutorial.more.body',
      placement: 'top',
      skipIfMissing: true,
      moreDetail: { bodyKey: 'variants.tutorial.more.moreDetail' },
    },
  ],
};

export function registerVariantsTutorials(): void {
  const tutorials = inject(TutorialService);
  const destroyRef = inject(DestroyRef);
  destroyRef.onDestroy(tutorials.register(VARIANTS_TUTORIAL, { autoStartIfUnseen: true }));
  destroyRef.onDestroy(tutorials.register(VARIANTS_MANAGE_TUTORIAL, { autoStartIfUnseen: false }));
}
