import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: "openDetail" goes last because it leaves the page.
export const GOALS_TUTORIAL: TutorialDefinition = {
  id: 'goals',
  pageId: 'goals',
  labelKey: 'goals.tutorial.flow.essentials',
  steps: [
    {
      anchorSelector: '[data-tutorial="goals-create"]',
      titleKey: 'goals.tutorial.create.title',
      bodyKey: 'goals.tutorial.create.body',
      action: { event: 'keydown', key: 'Enter', icon: 'plus' },
    },
    {
      anchorSelector: '[data-tutorial="goals-sky"]',
      titleKey: 'goals.tutorial.pick.title',
      bodyKey: 'goals.tutorial.pick.body',
      placement: 'bottom',
      action: {
        event: 'click',
        selector: '[data-tutorial="goals-sky"] [data-goal-id]',
        icon: 'sparkle',
      },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="goal-panel-steps"]',
      titleKey: 'goals.tutorial.steps.title',
      bodyKey: 'goals.tutorial.steps.body',
      skipIfMissing: true,
      moreDetail: { bodyKey: 'goals.tutorial.steps.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="goal-panel-actions"]',
      titleKey: 'goals.tutorial.actions.title',
      bodyKey: 'goals.tutorial.actions.body',
      action: { event: 'click', icon: 'dots-three-vertical' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="goals-sky"]',
      titleKey: 'goals.tutorial.move.title',
      bodyKey: 'goals.tutorial.move.body',
      placement: 'bottom',
      tier: 'avanzado',
    },
    {
      anchorSelector: '[data-tutorial="goals-filter"]',
      titleKey: 'goals.tutorial.filters.title',
      bodyKey: 'goals.tutorial.filters.body',
      action: { event: 'click', icon: 'faders-horizontal' },
      tier: 'avanzado',
    },
    {
      anchorSelector: '[data-tutorial="goals-view-toggle"]',
      titleKey: 'goals.tutorial.viewToggle.title',
      bodyKey: 'goals.tutorial.viewToggle.body',
      action: { event: 'click', icon: 'list-bullets' },
      skipIfMissing: true,
      tier: 'avanzado',
    },
    {
      anchorSelector: '[data-tutorial="goal-panel-open"]',
      titleKey: 'goals.tutorial.openDetail.title',
      bodyKey: 'goals.tutorial.openDetail.body',
      action: { event: 'click', icon: 'arrow-right' },
      skipIfMissing: true,
    },
  ],
};

export function registerGoalsTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(GOALS_TUTORIAL, { autoStartIfUnseen: true });
  inject(DestroyRef).onDestroy(dispose);
}
