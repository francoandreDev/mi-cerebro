import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: the breadcrumb only shows with the filters open or once a folder exists, so the
//      flow starts at the button that brings it and the other steps are skippable.
export const GOALS_FOLDERS_TUTORIAL: TutorialDefinition = {
  id: 'goals-folders',
  pageId: 'goals',
  labelKey: 'goals.tutorial.flow.folders',
  steps: [
    {
      anchorSelector: '[data-tutorial="goals-filter"]',
      titleKey: 'goals.tutorial.folders.menu.title',
      bodyKey: 'goals.tutorial.folders.menu.body',
      action: { event: 'click', icon: 'folder-plus' },
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-add"]',
      titleKey: 'goals.tutorial.folders.create.title',
      bodyKey: 'goals.tutorial.folders.create.body',
      action: { event: 'click', icon: 'folder-plus' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-child"]',
      titleKey: 'goals.tutorial.folders.open.title',
      bodyKey: 'goals.tutorial.folders.open.body',
      action: {
        event: 'click',
        selector: '[data-tutorial="folder-breadcrumb-child"] .child-open',
        icon: 'folder',
      },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-child-manage"]',
      titleKey: 'goals.tutorial.folders.manage.title',
      bodyKey: 'goals.tutorial.folders.manage.body',
      action: { event: 'click', icon: 'dots-three-vertical' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-root"]',
      titleKey: 'goals.tutorial.folders.navigate.title',
      bodyKey: 'goals.tutorial.folders.navigate.body',
      action: { event: 'click', icon: 'folder' },
      skipIfMissing: true,
    },
  ],
};

export function registerGoalsFoldersTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(GOALS_FOLDERS_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
