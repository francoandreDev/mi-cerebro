import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: mismo `id` que `lists.tutorial.ts` (el de /lists/:id) a propósito —
//      shelf y detalle nunca están montados a la vez, así que no hay
//      colisión en runtime y "Guía de la página" muestra el correcto según
//      cuál esté vivo. Copy dedicado, no reciclado de home-content.ts.
export const LISTS_SHELF_TUTORIAL: TutorialDefinition = {
  id: 'lists',
  pageId: 'lists',
  labelKey: 'lists.tutorial.flow.essentials',
  steps: [
    {
      anchorSelector: '[data-tutorial="lists-shelf-new"]',
      titleKey: 'lists.tutorial.create.title',
      bodyKey: 'lists.tutorial.create.body',
      action: { event: 'keydown', key: 'Enter', icon: 'plus' },
    },
    {
      anchorSelector: '[data-tutorial="lists-shelf-search"]',
      titleKey: 'lists.tutorial.search.title',
      bodyKey: 'lists.tutorial.search.body',
      placement: 'bottom',
    },
    {
      anchorSelector: '[data-tutorial="lists-shelf-entry"]',
      titleKey: 'lists.tutorial.addItem.title',
      bodyKey: 'lists.tutorial.addItem.body',
      action: {
        event: 'click',
        selector: '[data-tutorial="lists-shelf-entry"] .add',
        icon: 'plus',
      },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="lists-shelf-more"]',
      titleKey: 'lists.tutorial.order.title',
      bodyKey: 'lists.tutorial.order.body',
      action: { event: 'click', icon: 'sort-ascending' },
    },
    // why: the rail only exists past 20 lists.
    {
      anchorSelector: '[data-tutorial="lists-shelf-rail"]',
      titleKey: 'lists.tutorial.rail.title',
      bodyKey: 'lists.tutorial.rail.body',
      action: { event: 'click', icon: 'list-bullets' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="lists-shelf-axis"]',
      titleKey: 'lists.tutorial.axis.title',
      bodyKey: 'lists.tutorial.axis.body',
      action: {
        event: 'click',
        selector: '[data-tutorial="lists-shelf-axis"] .axis-btn',
        icon: 'sort-ascending',
      },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="lists-shelf-entry"]',
      titleKey: 'lists.tutorial.deleteEntry.title',
      bodyKey: 'lists.tutorial.deleteEntry.body',
      skipIfMissing: true,
      moreDetail: { bodyKey: 'lists.tutorial.deleteEntry.moreDetail' },
    },
  ],
};

export function registerListsShelfTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(LISTS_SHELF_TUTORIAL, { autoStartIfUnseen: true });
  inject(DestroyRef).onDestroy(dispose);
}
