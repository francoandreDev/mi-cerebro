import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: the setup steps and the status screen never show together, so every step
//      is skippable: whoever is not connected only sees the first one.
export const SYNC_TUTORIAL: TutorialDefinition = {
  id: 'sync',
  pageId: 'sync',
  steps: [
    {
      anchorSelector: '[data-tutorial="sync-setup"]',
      titleKey: 'sync.tutorial.setup.title',
      bodyKey: 'sync.tutorial.setup.body',
      skipIfMissing: true,
    },
    // why: no `action` on these two: practising the step would upload or download for real.
    {
      anchorSelector: '[data-tutorial="sync-push"]',
      titleKey: 'sync.tutorial.push.title',
      bodyKey: 'sync.tutorial.push.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="sync-fetch"]',
      titleKey: 'sync.tutorial.fetch.title',
      bodyKey: 'sync.tutorial.fetch.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="sync-console"]',
      titleKey: 'sync.tutorial.console.title',
      bodyKey: 'sync.tutorial.console.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="sync-autopush-toggle"]',
      titleKey: 'sync.tutorial.autoPush.title',
      bodyKey: 'sync.tutorial.autoPush.body',
      tier: 'avanzado',
      skipIfMissing: true,
      moreDetail: { bodyKey: 'sync.tutorial.autoPush.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="sync-more"]',
      titleKey: 'sync.tutorial.more.title',
      bodyKey: 'sync.tutorial.more.body',
      tier: 'avanzado',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="sync-divergent-link"]',
      titleKey: 'sync.tutorial.divergent.title',
      bodyKey: 'sync.tutorial.divergent.body',
      action: { event: 'click', icon: 'git-branch' },
      tier: 'avanzado',
      skipIfMissing: true,
    },
  ],
};

export function registerSyncTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(SYNC_TUTORIAL, { autoStartIfUnseen: true });
  inject(DestroyRef).onDestroy(dispose);
}
