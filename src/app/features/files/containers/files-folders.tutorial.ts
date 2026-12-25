import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: same shape as the folder flows of goals and notes. The breadcrumb only shows
//      once a folder exists; before that, a button next to "Colecciones" carries the
//      same `folder-breadcrumb-add` anchor.
export const FILES_FOLDERS_TUTORIAL: TutorialDefinition = {
  id: 'files-folders',
  pageId: 'files',
  labelKey: 'files.tutorial.flow.folders',
  steps: [
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-add"]',
      titleKey: 'files.tutorial.folders.create.title',
      bodyKey: 'files.tutorial.folders.create.body',
      action: { event: 'click', icon: 'folder-plus' },
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-child"]',
      titleKey: 'files.tutorial.folders.open.title',
      bodyKey: 'files.tutorial.folders.open.body',
      action: {
        event: 'click',
        selector: '[data-tutorial="folder-breadcrumb-child"] .child-open',
        icon: 'folder',
      },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-child-manage"]',
      titleKey: 'files.tutorial.folders.manage.title',
      bodyKey: 'files.tutorial.folders.manage.body',
      action: { event: 'click', icon: 'dots-three-vertical' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-root"]',
      titleKey: 'files.tutorial.folders.navigate.title',
      bodyKey: 'files.tutorial.folders.navigate.body',
      action: { event: 'click', icon: 'folder' },
      skipIfMissing: true,
    },
  ],
};

export function registerFilesFoldersTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(FILES_FOLDERS_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
