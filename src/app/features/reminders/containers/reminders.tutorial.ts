import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

export const REMINDERS_TUTORIAL: TutorialDefinition = {
  id: 'reminders',
  pageId: 'reminders',
  labelKey: 'reminders.tutorial.flow.essentials',
  steps: [
    {
      anchorSelector: '[data-tutorial="reminders-quick-add"]',
      titleKey: 'reminders.tutorial.compose.title',
      bodyKey: 'reminders.tutorial.compose.body',
      action: { event: 'keydown', key: 'Enter', icon: 'plus' },
    },
    {
      anchorSelector: '[data-tutorial="reminders-list"]',
      titleKey: 'reminders.tutorial.states.title',
      bodyKey: 'reminders.tutorial.states.body',
    },
    {
      anchorSelector: '[data-tutorial="reminder-open"]',
      titleKey: 'reminders.tutorial.open.title',
      bodyKey: 'reminders.tutorial.open.body',
      action: { event: 'click', icon: 'pencil-simple' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="reminder-recurrence"]',
      titleKey: 'reminders.tutorial.recurrence.title',
      bodyKey: 'reminders.tutorial.recurrence.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="reminder-pause"]',
      titleKey: 'reminders.tutorial.pause.title',
      bodyKey: 'reminders.tutorial.pause.body',
      action: { event: 'click', selector: '[data-tutorial="reminder-pause"] input', icon: 'check' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="reminders-palomar"]',
      titleKey: 'today.reminders.tutorial.palomar.title',
      bodyKey: 'today.reminders.tutorial.palomar.body',
    },
    {
      anchorSelector: '[data-tutorial="reminders-search"]',
      titleKey: 'reminders.tutorial.search.title',
      bodyKey: 'reminders.tutorial.search.body',
      action: { event: 'click', icon: 'magnifying-glass' },
    },
    {
      anchorSelector: '[data-tutorial="reminders-registry"]',
      titleKey: 'reminders.tutorial.existence.title',
      bodyKey: 'reminders.tutorial.existence.body',
    },
  ],
};

export function registerRemindersTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(REMINDERS_TUTORIAL, { autoStartIfUnseen: true });
  inject(DestroyRef).onDestroy(dispose);
}
