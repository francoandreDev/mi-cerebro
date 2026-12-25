import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: keeps the id of the old Panel, whose page became this one (route-page-id.ts).
export const TODAY_TUTORIAL: TutorialDefinition = {
  id: 'dashboard',
  pageId: 'dashboard',
  labelKey: 'today.tutorial.label',
  steps: [
    {
      anchorSelector: '[data-tutorial="today-capture"]',
      titleKey: 'today.tutorial.capture.title',
      bodyKey: 'today.tutorial.capture.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="today-tasks"]',
      titleKey: 'today.tutorial.tasks.title',
      bodyKey: 'today.tutorial.tasks.body',
    },
    {
      anchorSelector: '[data-tutorial="today-recent"]',
      titleKey: 'today.tutorial.recent.title',
      bodyKey: 'today.tutorial.recent.body',
    },
    {
      anchorSelector: '[data-tutorial="today-side"]',
      titleKey: 'today.tutorial.side.title',
      bodyKey: 'today.tutorial.side.body',
    },
    {
      anchorSelector: '[data-tutorial="today-resurface"]',
      titleKey: 'today.tutorial.resurface.title',
      bodyKey: 'today.tutorial.resurface.body',
      skipIfMissing: true,
    },
  ],
};

export function registerTodayTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(TODAY_TUTORIAL, { autoStartIfUnseen: true });
  inject(DestroyRef).onDestroy(dispose);
}
