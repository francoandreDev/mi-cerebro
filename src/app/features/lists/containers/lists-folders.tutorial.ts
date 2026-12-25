import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: the breadcrumb only shows once there is a folder, so the flow starts at the
//      menu that creates the first one and the breadcrumb steps are skippable.
export const LISTS_FOLDERS_TUTORIAL: TutorialDefinition = {
  id: 'lists-folders',
  pageId: 'lists',
  labelKey: 'lists.tutorial.flow.folders',
  steps: [
    {
      anchorSelector: '[data-tutorial="lists-shelf-more"]',
      titleKey: 'lists.tutorial.folders.menu.title',
      bodyKey: 'lists.tutorial.folders.menu.body',
      action: { event: 'click', icon: 'folder-plus' },
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-add"]',
      titleKey: 'lists.tutorial.folders.create.title',
      bodyKey: 'lists.tutorial.folders.create.body',
      action: { event: 'click', icon: 'folder-plus' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-child"]',
      titleKey: 'lists.tutorial.folders.open.title',
      bodyKey: 'lists.tutorial.folders.open.body',
      action: {
        event: 'click',
        selector: '[data-tutorial="folder-breadcrumb-child"] .child-open',
        icon: 'folder',
      },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-child-manage"]',
      titleKey: 'lists.tutorial.folders.manage.title',
      bodyKey: 'lists.tutorial.folders.manage.body',
      action: { event: 'click', icon: 'dots-three-vertical' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-root"]',
      titleKey: 'lists.tutorial.folders.navigate.title',
      bodyKey: 'lists.tutorial.folders.navigate.body',
      action: { event: 'click', icon: 'folder' },
      skipIfMissing: true,
    },
  ],
};

export function registerListsFoldersTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(LISTS_FOLDERS_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
