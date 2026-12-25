import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: tagging needs typed text, which the engine can't detect, so opening the menu
//      that holds the tags is the gesture to practise. Everything past the first two
//      steps needs a collection (or a file in it), hence skipIfMissing.
export const FILES_TUTORIAL: TutorialDefinition = {
  id: 'files',
  pageId: 'files',
  labelKey: 'files.tutorial.flow.essentials',
  steps: [
    {
      anchorSelector: '[data-tutorial="files-new"]',
      titleKey: 'files.tutorial.upload.title',
      bodyKey: 'files.tutorial.upload.body',
      action: { event: 'click', icon: 'plus' },
    },
    {
      anchorSelector: '[data-tutorial="files-wall"]',
      titleKey: 'files.tutorial.list.title',
      bodyKey: 'files.tutorial.list.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="files-add"]',
      titleKey: 'files.tutorial.open.title',
      bodyKey: 'files.tutorial.open.body',
      action: { event: 'click', icon: 'upload-simple' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="files-view"]',
      titleKey: 'files.tutorial.view.title',
      bodyKey: 'files.tutorial.view.body',
      action: { event: 'click', icon: 'push-pin' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="files-collection-menu"]',
      titleKey: 'files.tutorial.tags.title',
      bodyKey: 'files.tutorial.tags.body',
      action: { event: 'click', icon: 'tag' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="files-item"]',
      titleKey: 'files.tutorial.reorder.title',
      bodyKey: 'files.tutorial.reorder.body',
      action: { event: 'dragstart', icon: 'arrows-clockwise' },
      skipIfMissing: true,
      tier: 'avanzado',
    },
    {
      anchorSelector: '[data-tutorial="files-item"]',
      titleKey: 'files.tutorial.renameItem.title',
      bodyKey: 'files.tutorial.renameItem.body',
      action: {
        event: 'click',
        selector: '[data-tutorial="files-item-menu"] button',
        icon: 'pencil-simple',
      },
      skipIfMissing: true,
      tier: 'avanzado',
    },
    {
      anchorSelector: '[data-tutorial="files-title-input"]',
      titleKey: 'files.tutorial.editTitle.title',
      bodyKey: 'files.tutorial.editTitle.body',
      action: { event: 'click', icon: 'pencil-simple' },
      skipIfMissing: true,
      tier: 'avanzado',
    },
    {
      anchorSelector: '[data-tutorial="files-collection-menu"]',
      titleKey: 'files.tutorial.deleteCollection.title',
      bodyKey: 'files.tutorial.deleteCollection.body',
      action: { event: 'click', icon: 'trash' },
      skipIfMissing: true,
      tier: 'avanzado',
    },
    {
      anchorSelector: '[data-tutorial="files-download"]',
      titleKey: 'files.tutorial.download.title',
      bodyKey: 'files.tutorial.download.body',
      skipIfMissing: true,
    },
  ],
};

export function registerFilesTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(FILES_TUTORIAL, { autoStartIfUnseen: true });
  inject(DestroyRef).onDestroy(dispose);
}
