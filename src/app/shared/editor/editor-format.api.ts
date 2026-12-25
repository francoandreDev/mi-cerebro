import { Directive } from '@angular/core';
import type { Editor } from '@tiptap/core';

import { EditorFormatController } from './editor-format.controller';
import type { HeadingLevel } from './editor-handle.types';

// Formatting half of mc-editor's public API: what external chrome (the "Más"
// menu, the book reader) calls through a reference to the component.
@Directive()
export abstract class EditorFormatApi {
  protected editor: Editor | null = null;
  protected readonly format = new EditorFormatController(() => this.editor);
  readonly formatState = this.format.state.asReadonly();

  isBoldActive(): boolean {
    return this.formatState().bold;
  }
  isItalicActive(): boolean {
    return this.formatState().italic;
  }
  isHeadingLevelActive(level: HeadingLevel): boolean {
    return this.formatState().heading === level;
  }
  isCitationActive(): boolean {
    return this.formatState().citation;
  }
  isBulletListActive(): boolean {
    return this.formatState().bulletList;
  }
  isOrderedListActive(): boolean {
    return this.formatState().orderedList;
  }
  focusStart(): void {
    this.editor?.commands.focus('start');
  }
  focusEnd(): void {
    this.editor?.commands.focus('end');
  }
  toggleBold(): void {
    this.format.bold();
  }
  toggleItalic(): void {
    this.format.italic();
  }
  setHeadingLevel(level: HeadingLevel): void {
    this.format.heading(level);
  }
  toggleCitation(): void {
    this.format.citation();
  }
  toggleBulletList(): void {
    this.format.bulletList();
  }
  toggleOrderedList(): void {
    this.format.orderedList();
  }
  insertSceneBreak(): void {
    this.format.sceneBreak();
  }
}
