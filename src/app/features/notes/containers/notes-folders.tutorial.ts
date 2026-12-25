import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: the breadcrumb only shows once there is a folder, so the flow starts at the
//      menu that creates the first one and the breadcrumb steps are skippable. The
//      scheduling step lives in /notes/:id; it is skipped with no note open.
export const NOTES_FOLDERS_TUTORIAL: TutorialDefinition = {
  id: 'notes-folders',
  pageId: 'notes',
  labelKey: 'notes.tutorial.flow.folders',
  steps: [
    {
      anchorSelector: '[data-tutorial="notes-more"]',
      titleKey: 'notes.tutorial.folders.menu.title',
      bodyKey: 'notes.tutorial.folders.menu.body',
      action: { event: 'click', icon: 'folder-plus' },
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-add"]',
      titleKey: 'notes.tutorial.folders.create.title',
      bodyKey: 'notes.tutorial.folders.create.body',
      action: { event: 'click', icon: 'folder-plus' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-child"]',
      titleKey: 'notes.tutorial.folders.open.title',
      bodyKey: 'notes.tutorial.folders.open.body',
      action: {
        event: 'click',
        selector: '[data-tutorial="folder-breadcrumb-child"] .child-open',
        icon: 'folder',
      },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-child-manage"]',
      titleKey: 'notes.tutorial.folders.manage.title',
      bodyKey: 'notes.tutorial.folders.manage.body',
      action: { event: 'click', icon: 'dots-three-vertical' },
      skipIfMissing: true,
      moreDetail: { bodyKey: 'notes.tutorial.folders.manage.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="folder-breadcrumb-root"]',
      titleKey: 'notes.tutorial.folders.navigate.title',
      bodyKey: 'notes.tutorial.folders.navigate.body',
      action: { event: 'click', icon: 'folder' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="notes-schedule"]',
      titleKey: 'notes.tutorial.folders.schedule.title',
      bodyKey: 'notes.tutorial.folders.schedule.body',
      action: { event: 'click', icon: 'calendar-blank' },
      skipIfMissing: true,
      tier: 'avanzado',
    },
  ],
};

export function registerNotesFoldersTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(NOTES_FOLDERS_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
