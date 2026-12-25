import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: one flow for both screens — creating a gallery lands on /images/:id, so the
//      later steps anchor there, and every step skips itself when its screen is not
//      the one showing.
export const IMAGES_TUTORIAL: TutorialDefinition = {
  id: 'images',
  pageId: 'images',
  steps: [
    {
      anchorSelector: '[data-tutorial="images-new"]',
      titleKey: 'images.tutorial.create.title',
      bodyKey: 'images.tutorial.create.body',
      action: { event: 'click', icon: 'plus' },
      moreDetail: { bodyKey: 'images.tutorial.create.moreDetail' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="images-room"]',
      titleKey: 'images.tutorial.upload.title',
      bodyKey: 'images.tutorial.upload.body',
      action: { event: 'keydown', key: 'v', ctrlOrMeta: true, icon: 'upload-simple' },
      skipIfMissing: true,
      moreDetail: { bodyKey: 'images.tutorial.upload.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="images-frame-open"]',
      titleKey: 'images.tutorial.open.title',
      bodyKey: 'images.tutorial.open.body',
      action: { event: 'click', icon: 'eye' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="images-frame-delete"]',
      titleKey: 'images.tutorial.deleteImage.title',
      bodyKey: 'images.tutorial.deleteImage.body',
      action: { event: 'click', icon: 'trash' },
      tier: 'avanzado',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="images-plan"]',
      titleKey: 'images.tutorial.navigate.title',
      bodyKey: 'images.tutorial.navigate.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="images-walk"]',
      titleKey: 'images.tutorial.walk.title',
      bodyKey: 'images.tutorial.walk.body',
      action: { event: 'click', icon: 'eye' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="images-room-minimap"]',
      titleKey: 'images.tutorial.minimap.title',
      bodyKey: 'images.tutorial.minimap.body',
      skipIfMissing: true,
      moreDetail: { bodyKey: 'images.tutorial.minimap.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="images-gallery-menu"]',
      titleKey: 'images.tutorial.data.title',
      bodyKey: 'images.tutorial.data.body',
      action: { event: 'click', icon: 'dots-three-vertical' },
      tier: 'avanzado',
      skipIfMissing: true,
    },
  ],
};

export function registerImagesTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(IMAGES_TUTORIAL, { autoStartIfUnseen: true });
  inject(DestroyRef).onDestroy(dispose);
}
