import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition, TutorialStep } from '@core/tutorials/tutorial.types';

export const SETTINGS_TUTORIAL: TutorialDefinition = {
  id: 'settings',
  pageId: 'settings',
  labelKey: 'settings.tutorial.flow.navigation',
  steps: [
    {
      anchorSelector: '[data-tutorial="settings-rail-icon"]',
      titleKey: 'settings.tutorial.open.title',
      bodyKey: 'settings.tutorial.open.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="settings-nav"]',
      titleKey: 'settings.tutorial.nav.title',
      bodyKey: 'settings.tutorial.nav.body',
      action: { event: 'click', icon: 'caret-right' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="settings-search"]',
      titleKey: 'settings.tutorial.search.title',
      bodyKey: 'settings.tutorial.search.body',
    },
    {
      anchorSelector: '[data-tutorial="setting-lead"]',
      titleKey: 'settings.tutorial.instant.title',
      bodyKey: 'settings.tutorial.instant.body',
      skipIfMissing: true,
    },
  ],
};

// why: a search in progress can hide any row, so every row step is skippable.
const row = (
  id: string,
  text: Pick<TutorialStep, 'titleKey' | 'bodyKey' | 'moreDetail'>,
): TutorialStep => ({
  anchorSelector: `[data-tutorial="setting-${id}"]`,
  tier: 'avanzado',
  skipIfMissing: true,
  ...text,
});

export const SETTINGS_BACKUP_TUTORIAL: TutorialDefinition = {
  id: 'settings-remote-versioning',
  pageId: 'settings',
  labelKey: 'settings.tutorial.flow.remoteVersioning',
  steps: [
    row('autocommit', {
      titleKey: 'settings.tutorial.remoteVersioning.versioning.title',
      bodyKey: 'settings.tutorial.remoteVersioning.versioning.body',
    }),
    row('github', {
      titleKey: 'settings.tutorial.remoteVersioning.remote.title',
      bodyKey: 'settings.tutorial.remoteVersioning.remote.body',
    }),
    row('compaction', {
      titleKey: 'settings.tutorial.remoteVersioning.compaction.title',
      bodyKey: 'settings.tutorial.remoteVersioning.compaction.body',
    }),
  ],
};

export const SETTINGS_ALERTS_TUTORIAL: TutorialDefinition = {
  id: 'settings-reminders-goals',
  pageId: 'settings',
  labelKey: 'settings.tutorial.flow.remindersGoals',
  steps: [
    row('lead', {
      titleKey: 'settings.tutorial.remindersGoals.reminders.title',
      bodyKey: 'settings.tutorial.remindersGoals.reminders.body',
    }),
    row('goals-dormant', {
      titleKey: 'settings.tutorial.remindersGoals.goals.title',
      bodyKey: 'settings.tutorial.remindersGoals.goals.body',
    }),
    row('author', {
      titleKey: 'settings.tutorial.remindersGoals.author.title',
      bodyKey: 'settings.tutorial.remindersGoals.author.body',
    }),
  ],
};

export const SETTINGS_THEME_TUTORIAL: TutorialDefinition = {
  id: 'settings-theme-export',
  pageId: 'settings',
  labelKey: 'settings.tutorial.flow.themeExport',
  steps: [
    row('theme', {
      titleKey: 'settings.tutorial.themeExport.theme.title',
      bodyKey: 'settings.tutorial.themeExport.theme.body',
      moreDetail: { bodyKey: 'settings.tutorial.themeExport.theme.moreDetail' },
    }),
    row('export', {
      titleKey: 'settings.tutorial.themeExport.export.title',
      bodyKey: 'settings.tutorial.themeExport.export.body',
    }),
  ],
};

export function registerSettingsTutorials(): void {
  const tutorials = inject(TutorialService);
  const disposers = [
    tutorials.register(SETTINGS_TUTORIAL, { autoStartIfUnseen: true }),
    ...[SETTINGS_BACKUP_TUTORIAL, SETTINGS_ALERTS_TUTORIAL, SETTINGS_THEME_TUTORIAL].map((def) =>
      tutorials.register(def, { autoStartIfUnseen: false }),
    ),
  ];
  inject(DestroyRef).onDestroy(() => disposers.forEach((dispose) => dispose()));
}
