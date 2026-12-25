// Contract between mc-editor and whatever chrome drives it from the outside
// ("Más" menu of mc-entity-editor, the inline tools menu, the book reader).

import { InjectionToken } from '@angular/core';

export type HeadingLevel = 2 | 3 | 4;

export interface EditorFormatState {
  readonly bold: boolean;
  readonly italic: boolean;
  readonly heading: HeadingLevel | 0;
  readonly citation: boolean;
  readonly bulletList: boolean;
  readonly orderedList: boolean;
  readonly highlight: string | null;
}

export interface EditorHandle {
  isEditable(): boolean;
  formatState(): EditorFormatState;
  hasImageGalleries(): boolean;
  areCommentsAvailable(): boolean;
  isCombinedView(): boolean;
  isTypewriterActive(): boolean;
  focusStart(): void;
  toggleBold(): void;
  toggleItalic(): void;
  setHeadingLevel(level: HeadingLevel): void;
  toggleCitation(): void;
  toggleBulletList(): void;
  toggleOrderedList(): void;
  insertSceneBreak(): void;
  openImagePicker(): void;
  triggerLink(): void;
  toggleTypewriterMode(): void;
  toggleCombinedView(): void;
  openCommentsIndex(): void;
  openDraftsIndex(): void;
}

// why: provided by mc-entity-editor. When present, the layout already shows
//      the editor tools under "Más", so mc-editor drops its own tools button.
export const EDITOR_TOOLS_HOST = new InjectionToken<true>('mc-editor-tools-host');
