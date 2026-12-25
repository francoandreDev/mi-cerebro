import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

export const CALENDAR_TUTORIAL: TutorialDefinition = {
  id: 'calendar',
  pageId: 'calendar',
  labelKey: 'calendar.tutorial.flow.essentials',
  steps: [
    {
      anchorSelector: '[data-tutorial="calendar-table"]',
      titleKey: 'calendar.tutorial.day.title',
      bodyKey: 'calendar.tutorial.day.body',
      action: { event: 'click', icon: 'calendar-check' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="calendar-add"]',
      titleKey: 'calendar.tutorial.create.title',
      bodyKey: 'calendar.tutorial.create.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="calendar-table"]',
      titleKey: 'calendar.tutorial.dragReschedule.title',
      bodyKey: 'calendar.tutorial.dragReschedule.body',
      action: {
        event: 'dragstart',
        selector: '[data-tutorial="calendar-table"] [draggable="true"]',
        icon: 'arrows-clockwise',
      },
      skipIfMissing: true,
      tier: 'avanzado',
    },
    {
      anchorSelector: '[data-tutorial="calendar-views"]',
      titleKey: 'calendar.tutorial.views.title',
      bodyKey: 'calendar.tutorial.views.body',
      action: { event: 'click', icon: 'calendar-dots' },
      moreDetail: { bodyKey: 'calendar.tutorial.views.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="calendar-filter"]',
      titleKey: 'calendar.tutorial.filter.title',
      bodyKey: 'calendar.tutorial.filter.body',
      action: { event: 'click', icon: 'funnel' },
    },
  ],
};

export function registerCalendarTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(CALENDAR_TUTORIAL, { autoStartIfUnseen: true });
  inject(DestroyRef).onDestroy(dispose);
}
