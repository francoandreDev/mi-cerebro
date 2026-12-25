import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: started by hand from the page guide — `calendar` already covers the first visit.
export const CALENDAR_WEEK_TUTORIAL: TutorialDefinition = {
  id: 'calendar-week',
  pageId: 'calendar',
  labelKey: 'calendar.tutorial.flow.week',
  steps: [
    {
      anchorSelector: '[data-tutorial="calendar-views"]',
      titleKey: 'calendar.tutorial.week.enter.title',
      bodyKey: 'calendar.tutorial.week.enter.body',
      action: {
        event: 'click',
        selector: '[data-tutorial="calendar-views"] button:first-child',
        icon: 'books',
      },
      moreDetail: { bodyKey: 'calendar.tutorial.week.enter.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="calendar-book-nav"]',
      titleKey: 'calendar.tutorial.week.nav.title',
      bodyKey: 'calendar.tutorial.week.nav.body',
      action: { event: 'click', icon: 'caret-left' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="calendar-book-days"]',
      titleKey: 'calendar.tutorial.week.pickDay.title',
      bodyKey: 'calendar.tutorial.week.pickDay.body',
      action: { event: 'click', selector: '[data-tutorial="calendar-book-days"] .day-row' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="calendar-book-create"]',
      titleKey: 'calendar.tutorial.week.create.title',
      bodyKey: 'calendar.tutorial.week.create.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="calendar-book-close"]',
      titleKey: 'calendar.tutorial.week.close.title',
      bodyKey: 'calendar.tutorial.week.close.body',
      action: { event: 'click', icon: 'x' },
      skipIfMissing: true,
    },
  ],
};

export function registerCalendarWeekTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(CALENDAR_WEEK_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
