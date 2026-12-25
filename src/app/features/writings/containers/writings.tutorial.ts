import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: everything after the first step lives in /writings/:id, so it is skippable when no
//      writing is open. Typewriter mode and "delete" are items of the "Más" menu: the
//      step before them opens it. Delete asks for confirmation, so practicing is safe.
export const WRITINGS_TUTORIAL: TutorialDefinition = {
  id: 'writings',
  pageId: 'writings',
  labelKey: 'writings.tutorial.flow.essentials',
  steps: [
    {
      anchorSelector: '[data-tutorial="writings-new"]',
      titleKey: 'writings.tutorial.create.title',
      bodyKey: 'writings.tutorial.create.body',
      action: { event: 'keydown', key: 'Enter', icon: 'plus' },
    },
    {
      anchorSelector: '[data-tutorial="writings-editor"]',
      titleKey: 'writings.tutorial.editor.title',
      bodyKey: 'writings.tutorial.editor.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="writings-editor-deadline"]',
      titleKey: 'writings.tutorial.deadline.title',
      bodyKey: 'writings.tutorial.deadline.body',
      action: { event: 'click', icon: 'calendar-dots' },
      moreDetail: { bodyKey: 'writings.tutorial.deadline.moreDetail' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="writings-editor-tags"]',
      titleKey: 'writings.tutorial.tags.title',
      bodyKey: 'writings.tutorial.tags.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="writings-editor"]',
      titleKey: 'writings.tutorial.autosave.title',
      bodyKey: 'writings.tutorial.autosave.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="writings-editor"]',
      titleKey: 'writings.tutorial.focus.title',
      bodyKey: 'writings.tutorial.focus.body',
      action: { event: 'keydown', key: 'f', shiftKey: true, altKey: true, icon: 'eye' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="editor-more"]',
      titleKey: 'writings.tutorial.more.title',
      bodyKey: 'writings.tutorial.more.body',
      placement: 'left',
      action: { event: 'click', icon: 'plus-circle' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="editor-toolbar-typewriter"]',
      titleKey: 'writings.tutorial.typewriter.title',
      bodyKey: 'writings.tutorial.typewriter.body',
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="writings-editor-delete"]',
      titleKey: 'writings.tutorial.delete.title',
      bodyKey: 'writings.tutorial.delete.body',
      action: { event: 'click', icon: 'trash' },
      tier: 'avanzado',
      skipIfMissing: true,
    },
  ],
};

export function registerWritingsTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(WRITINGS_TUTORIAL, { autoStartIfUnseen: true });
  inject(DestroyRef).onDestroy(dispose);
}
