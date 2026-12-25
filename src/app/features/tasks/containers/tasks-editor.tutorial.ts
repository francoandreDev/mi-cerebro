import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: no `route` — the flow only registers while a task is open, so it always has one.
//      "Eliminar" exists only while the "Más" menu is open, hence the step before it.
export const TASKS_EDITOR_TUTORIAL: TutorialDefinition = {
  id: 'tasks-editor',
  pageId: 'tasks',
  labelKey: 'tasks.tutorial.flow.editor',
  steps: [
    {
      anchorSelector: '[data-tutorial="tasks-editor-dates"]',
      titleKey: 'tasks.tutorial.editor.dates.title',
      bodyKey: 'tasks.tutorial.editor.dates.body',
    },
    {
      anchorSelector: '[data-tutorial="tasks-editor-reminder"]',
      titleKey: 'tasks.tutorial.editor.reminder.title',
      bodyKey: 'tasks.tutorial.editor.reminder.body',
    },
    {
      anchorSelector: '[data-tutorial="tasks-editor-tags"]',
      titleKey: 'tasks.tutorial.editor.tags.title',
      bodyKey: 'tasks.tutorial.editor.tags.body',
    },
    {
      anchorSelector: '[data-tutorial="editor-host"]',
      titleKey: 'tasks.tutorial.editor.focus.title',
      bodyKey: 'tasks.tutorial.editor.focus.body',
      action: { event: 'keydown', key: 'f', shiftKey: true, altKey: true, icon: 'eye' },
      skipIfMissing: true,
    },
    {
      anchorSelector: '[data-tutorial="editor-more"]',
      titleKey: 'editor.tutorial.more.title',
      bodyKey: 'editor.tutorial.more.body',
      action: { event: 'click', icon: 'dots-three-vertical' },
    },
    {
      anchorSelector: '[data-tutorial="tasks-editor-delete"]',
      titleKey: 'tasks.tutorial.editor.delete.title',
      bodyKey: 'tasks.tutorial.editor.delete.body',
      skipIfMissing: true,
    },
  ],
};

export function registerTasksEditorTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(TASKS_EDITOR_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
