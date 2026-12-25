import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: the breadcrumb only shows with the filters open or once a folder exists, so the
//      flow starts at the button that brings it and the other steps are skippable.
export const TASKS_FOLDERS_TUTORIAL: TutorialDefinition = {
  id: 'tasks-folders',
  pageId: 'tasks',
  labelKey: 'tasks.tutorial.flow.folders',
  steps: [
    {
      anchorSelector: '[data-tutorial="tasks-filter"]',
      titleKey: 'tasks.tutorial.folders.menu.title',
      bodyKey: 'tasks.tutorial.folders.menu.body',
      action: { event: 'click', icon: 'folder-plus' },
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-add"]',
      titleKey: 'tasks.tutorial.folders.create.title',
      bodyKey: 'tasks.tutorial.folders.create.body',
      action: { event: 'click', icon: 'folder-plus' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-child"]',
      titleKey: 'tasks.tutorial.folders.open.title',
      bodyKey: 'tasks.tutorial.folders.open.body',
      action: {
        event: 'click',
        selector: '[data-tutorial="folder-breadcrumb-child"] .child-open',
        icon: 'folder',
      },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-child-manage"]',
      titleKey: 'tasks.tutorial.folders.manage.title',
      bodyKey: 'tasks.tutorial.folders.manage.body',
      action: { event: 'click', icon: 'dots-three-vertical' },
      skipIfMissing: true,
      moreDetail: { bodyKey: 'tasks.tutorial.folders.manage.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-root"]',
      titleKey: 'tasks.tutorial.folders.navigate.title',
      bodyKey: 'tasks.tutorial.folders.navigate.body',
      action: { event: 'click', icon: 'folder' },
      skipIfMissing: true,
    },
  ],
};

export function registerTasksFoldersTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(TASKS_FOLDERS_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
