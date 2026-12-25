import { DestroyRef, inject } from '@angular/core';

import { TutorialService } from '@core/tutorials/tutorial.service';
import type { TutorialDefinition } from '@core/tutorials/tutorial.types';

// why: el formato vive en el menú que aparece al seleccionar texto (efímero:
//      sólo existe con una selección) y el resto en "Más". Por eso el primer
//      step apunta al texto, siempre presente, y los de adentro del menú
//      llevan `skipIfMissing`: si la persona avanza sin abrirlo, se saltan.
//      `editor-more` y `editor-toolbar-*` son anchors genéricos de
//      `shared/editor` — cualquier pantalla con `mc-editor` los hereda. Sin
//      `route`: se registra dentro de `NotesContainer` (`/notes/:id`).
export const NOTES_EDITOR_ADVANCED_TUTORIAL: TutorialDefinition = {
  id: 'notes-editor-advanced',
  pageId: 'notes',
  labelKey: 'notes.tutorial.flow.editorAdvanced',
  steps: [
    {
      anchorSelector: '[data-tutorial="editor-host"]',
      titleKey: 'notes.tutorial.editorAdvanced.format.title',
      bodyKey: 'notes.tutorial.editorAdvanced.format.body',
      moreDetail: { bodyKey: 'notes.tutorial.editorAdvanced.format.moreDetail' },
    },
    {
      anchorSelector: '[data-tutorial="editor-more"]',
      titleKey: 'editor.tutorial.more.title',
      bodyKey: 'editor.tutorial.more.body',
      action: { event: 'click', icon: 'plus-circle' },
      placement: 'left',
    },
    {
      anchorSelector: '[data-tutorial="editor-toolbar-structure"]',
      titleKey: 'notes.tutorial.editorAdvanced.structure.title',
      bodyKey: 'notes.tutorial.editorAdvanced.structure.body',
      moreDetail: { bodyKey: 'notes.tutorial.editorAdvanced.structure.moreDetail' },
      placement: 'left',
      skipIfMissing: true,
    },
    // why: el ítem sólo existe cuando ya hay al menos una galería.
    {
      anchorSelector: '[data-tutorial="editor-toolbar-insert-image"]',
      titleKey: 'notes.tutorial.editorAdvanced.image.title',
      bodyKey: 'notes.tutorial.editorAdvanced.image.body',
      placement: 'left',
      skipIfMissing: true,
    },
  ],
};

export function registerNotesEditorAdvancedTutorial(): void {
  const tutorials = inject(TutorialService);
  const dispose = tutorials.register(NOTES_EDITOR_ADVANCED_TUTORIAL, { autoStartIfUnseen: false });
  inject(DestroyRef).onDestroy(dispose);
}
