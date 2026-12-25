import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

export const TASKS_TUTORIAL: TutorialDefinition = {
  id: 'tasks',
  pageId: 'tasks',
  labelKey: 'tasks.tutorial.flow.essentials',
  steps: [
    {
      anchorSelector: '[data-tutorial="tasks-compose"]',
      titleKey: 'tasks.tutorial.compose.title',
      bodyKey: 'tasks.tutorial.compose.body',
      action: { event: 'keydown', key: 'Enter', icon: 'plus' },
    },
    {
      anchorSelector: '[data-tutorial="tasks-compose"]',
      titleKey: 'tasks.tutorial.date.title',
      bodyKey: 'tasks.tutorial.date.body',
      moreDetail: { bodyKey: 'tasks.tutorial.date.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="tasks-planters"]',
      titleKey: 'tasks.tutorial.harvest.title',
      bodyKey: 'tasks.tutorial.harvest.body',
      placement: 'bottom',
      action: {
        event: 'click',
        selector: '[data-tutorial="tasks-planters"] mc-check-button',
        icon: 'check',
      },
    },
    {
      anchorSelector: '[data-tutorial="tasks-planters"]',
      titleKey: 'tasks.tutorial.transplant.title',
      bodyKey: 'tasks.tutorial.transplant.body',
      placement: 'bottom',
      action: { event: 'keydown', key: 'ArrowRight', shiftKey: true, icon: 'arrow-right' },
    },
    {
      anchorSelector: '[data-tutorial="tasks-planters"]',
      titleKey: 'tasks.tutorial.transplantDrag.title',
      bodyKey: 'tasks.tutorial.transplantDrag.body',
      placement: 'bottom',
      action: { event: 'dragstart', icon: 'arrows-clockwise' },
      tier: 'avanzado',
    },
    {
      anchorSelector: '[data-tutorial="tasks-planters"]',
      titleKey: 'tasks.tutorial.water.title',
      bodyKey: 'tasks.tutorial.water.body',
      placement: 'bottom',
      action: {
        event: 'click',
        selector: '[data-tutorial="tasks-planters"] .more',
        icon: 'dots-three-vertical',
      },
      tier: 'avanzado',
    },
    {
      anchorSelector: '[data-tutorial="tasks-basket"]',
      titleKey: 'tasks.tutorial.basket.title',
      bodyKey: 'tasks.tutorial.basket.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="tasks-filter"]',
      titleKey: 'tasks.tutorial.filter.title',
      bodyKey: 'tasks.tutorial.filter.body',
      action: { event: 'click' },
      tier: 'avanzado',
    },
    {
      anchorSelector: '[data-tutorial="tasks-view-toggle"]',
      titleKey: 'tasks.tutorial.viewToggle.title',
      bodyKey: 'tasks.tutorial.viewToggle.body',
      action: { event: 'click', icon: 'list-bullets' },
      tier: 'avanzado',
    },
  ],
};

export function registerTasksTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(TASKS_TUTORIAL, { autoStartIfUnseen: true });
  inject(DestroyRef).onDestroy(dispose);
}
