import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: no `route` — the flow only registers while a goal is open, so it always has one.
//      The right click that opens a star's menu isn't an event a step can wait for.
export const GOALS_CONSTELLATION_TUTORIAL: TutorialDefinition = {
  id: 'goals-constellation',
  pageId: 'goals',
  labelKey: 'goals.tutorial.flow.constellation',
  steps: [
    {
      anchorSelector: '[data-tutorial="goal-constellation-canvas"]',
      titleKey: 'goals.tutorial.constellation.create.title',
      bodyKey: 'goals.tutorial.constellation.create.body',
      action: { event: 'click', icon: 'plus' },
    },
    {
      anchorSelector: '[data-tutorial="goal-star"]',
      titleKey: 'goals.tutorial.constellation.drag.title',
      bodyKey: 'goals.tutorial.constellation.drag.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="goal-star"]',
      titleKey: 'goals.tutorial.constellation.toggleDone.title',
      bodyKey: 'goals.tutorial.constellation.toggleDone.body',
      action: { event: 'click', icon: 'check' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="goal-star"]',
      titleKey: 'goals.tutorial.constellation.rename.title',
      bodyKey: 'goals.tutorial.constellation.rename.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="goal-star-popover-delete"]',
      titleKey: 'goals.tutorial.constellation.delete.title',
      bodyKey: 'goals.tutorial.constellation.delete.body',
      action: { event: 'click', icon: 'trash' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="goal-star"]',
      titleKey: 'goals.tutorial.constellation.multiSelect.title',
      bodyKey: 'goals.tutorial.constellation.multiSelect.body',
      action: { event: 'click', selector: '[data-tutorial="goal-star"]', shiftKey: true },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="goal-selection-toolbar"]',
      titleKey: 'goals.tutorial.constellation.batchToolbar.title',
      bodyKey: 'goals.tutorial.constellation.batchToolbar.body',
      action: { event: 'click', selector: '[data-tutorial="goal-selection-toggle-done"]' },
      skipIfMissing: true,
      moreDetail: { bodyKey: 'goals.tutorial.constellation.batchToolbar.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="goal-steps"]',
      titleKey: 'goals.tutorial.constellation.steps.title',
      bodyKey: 'goals.tutorial.constellation.steps.body',
    },
    {
      anchorSelector: '[data-tutorial="goal-deadline-chip"]',
      titleKey: 'goals.tutorial.constellation.deadline.title',
      bodyKey: 'goals.tutorial.constellation.deadline.body',
      moreDetail: { bodyKey: 'goals.tutorial.constellation.deadline.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="goal-priority"]',
      titleKey: 'goals.tutorial.constellation.priority.title',
      bodyKey: 'goals.tutorial.constellation.priority.body',
      action: { event: 'click', selector: '[data-tutorial="goal-priority"] button' },
    },
    {
      anchorSelector: '[data-tutorial="goal-reminder-enabled"]',
      titleKey: 'goals.tutorial.constellation.reminderEnabled.title',
      bodyKey: 'goals.tutorial.constellation.reminderEnabled.body',
    },
    {
      anchorSelector: '[data-tutorial="goal-reminder-lead"]',
      titleKey: 'goals.tutorial.constellation.reminderLead.title',
      bodyKey: 'goals.tutorial.constellation.reminderLead.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="goal-reminder-dormant"]',
      titleKey: 'goals.tutorial.constellation.reminderDormant.title',
      bodyKey: 'goals.tutorial.constellation.reminderDormant.body',
      action: { event: 'click', selector: '[data-tutorial="goal-reminder-dormant"] input' },
    },
  ],
};

export function registerGoalsConstellationTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(GOALS_CONSTELLATION_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
