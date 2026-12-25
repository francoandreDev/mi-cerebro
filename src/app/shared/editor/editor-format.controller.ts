// Formatting side of the editor: mirrors which marks/nodes are active at the
// caret into a signal and runs the matching TipTap commands.

import { signal } from '@angular/core';
import type { Editor } from '@tiptap/core';

import { IMAGE_REF_NAME } from '@core/tiptap/image-ref/image-ref.node';

import type { EditorFormatState, HeadingLevel } from './editor-handle.types';

const EMPTY: EditorFormatState = {
  bold: false,
  italic: false,
  heading: 0,
  citation: false,
  bulletList: false,
  orderedList: false,
  highlight: null,
};
const LEVELS: readonly HeadingLevel[] = [2, 3, 4];

export class EditorFormatController {
  readonly state = signal<EditorFormatState>(EMPTY, { equal: sameState });

  constructor(private readonly editor: () => Editor | null) {}

  refresh(ed: Editor): void {
    this.state.set({
      bold: ed.isActive('bold'),
      italic: ed.isActive('italic'),
      heading: LEVELS.find((level) => ed.isActive('heading', { level })) ?? 0,
      citation: ed.isActive('citation'),
      bulletList: ed.isActive('bulletList'),
      orderedList: ed.isActive('orderedList'),
      highlight: (ed.getAttributes('highlight')['color'] as string | undefined) ?? null,
    });
  }

  bold(): void {
    this.editor()?.chain().focus().toggleBold().run();
  }
  italic(): void {
    this.editor()?.chain().focus().toggleItalic().run();
  }
  bulletList(): void {
    this.editor()?.chain().focus().toggleBulletList().run();
  }
  orderedList(): void {
    this.editor()?.chain().focus().toggleOrderedList().run();
  }
  // why: levels capped at 2-4 — the chapter title (books) / entity title
  //      already reads as the de-facto H1, so H1 stays out of the schema
  //      entirely (see setup-editor.ts's `levels: [2, 3, 4]`).
  heading(level: HeadingLevel): void {
    this.editor()?.chain().focus().toggleHeading({ level }).run();
  }
  citation(): void {
    this.editor()?.chain().focus().toggleCitation().run();
  }
  // why: inserting goes after the selection — the menu keeps it alive, and
  //      TipTap would otherwise replace the selected text.
  sceneBreak(): void {
    const ed = this.editor();
    ed?.chain().focus().setTextSelection(ed.state.selection.to).setHorizontalRule().run();
  }
  highlight(color: string | null): void {
    const chain = this.editor()?.chain().focus();
    if (color === null) chain?.unsetHighlight().run();
    else chain?.toggleHighlight({ color }).run();
  }
  image(attrs: { galleryId: string; imageId: string; alt: string }): void {
    const ed = this.editor();
    ed?.chain()
      .focus()
      .setTextSelection(ed.state.selection.to)
      .insertContent({ type: IMAGE_REF_NAME, attrs })
      .run();
  }
}

function sameState(a: EditorFormatState, b: EditorFormatState): boolean {
  return (Object.keys(a) as (keyof EditorFormatState)[]).every((k) => a[k] === b[k]);
}
