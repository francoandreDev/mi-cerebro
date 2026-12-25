import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: with no reminders yet there is no row to point at, so only the first step,
//      anchored on the list itself, is unconditional.
export const REMINDERS_SNOOZE_TUTORIAL: TutorialDefinition = {
  id: 'reminders-snooze',
  pageId: 'reminders',
  labelKey: 'reminders.tutorial.flow.snooze',
  steps: [
    {
      anchorSelector: '[data-tutorial="reminders-list"]',
      titleKey: 'reminders.tutorial.snooze.options.title',
      bodyKey: 'reminders.tutorial.snooze.options.body',
    },
    {
      anchorSelector: '[data-tutorial="reminder-snooze"]',
      titleKey: 'reminders.tutorial.snooze.openOverflow.title',
      bodyKey: 'reminders.tutorial.snooze.openOverflow.body',
      action: { event: 'click', icon: 'clock-counter-clockwise' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="reminder-open"]',
      titleKey: 'reminders.tutorial.snooze.openDetail.title',
      bodyKey: 'reminders.tutorial.snooze.openDetail.body',
      action: { event: 'click', icon: 'pencil-simple' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="reminder-duplicate"]',
      titleKey: 'reminders.tutorial.snooze.duplicate.title',
      bodyKey: 'reminders.tutorial.snooze.duplicate.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="reminder-delete"]',
      titleKey: 'reminders.tutorial.snooze.delete.title',
      bodyKey: 'reminders.tutorial.snooze.delete.body',
      skipIfMissing: true,
    },
  ],
};

export function registerRemindersSnoozeTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(REMINDERS_SNOOZE_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
