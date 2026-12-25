import type { TranslationKey } from '@core/i18n/i18n.types';

import type { EditorFormatState } from './editor-handle.types';

export type SelectionAction =
  | 'bold'
  | 'italic'
  | 'heading2'
  | 'heading3'
  | 'heading4'
  | 'citation'
  | 'bulletList'
  | 'orderedList'
  | 'highlight'
  | 'link'
  | 'comment'
  | 'propose';

export type SelectionMenuPreset = 'default' | 'book';

interface SelectionMenuLayout {
  readonly primary: readonly SelectionAction[];
  readonly overflow: readonly SelectionAction[];
}

// why: books favour quoting and commenting over lists and highlighting, so the
//      same actions swap places between the bar and its overflow — nothing is
//      ever dropped from one preset.
const LAYOUTS: Readonly<Record<SelectionMenuPreset, SelectionMenuLayout>> = {
  default: {
    primary: ['bold', 'italic', 'heading2', 'bulletList', 'highlight', 'link'],
    overflow: ['comment', 'propose', 'citation', 'heading3', 'heading4', 'orderedList'],
  },
  book: {
    primary: ['bold', 'italic', 'heading2', 'citation', 'comment', 'link'],
    overflow: ['propose', 'heading3', 'heading4', 'bulletList', 'orderedList', 'highlight'],
  },
};

export interface SelectionMenuContext {
  readonly editable: boolean;
  readonly comments: boolean;
  readonly proposing: boolean;
}

const isAvailable = (action: SelectionAction, ctx: SelectionMenuContext): boolean => {
  if (action === 'comment') return ctx.comments && !ctx.proposing;
  if (action === 'propose') return ctx.comments && ctx.editable && !ctx.proposing;
  return ctx.editable;
};

export const selectionMenuFor = (
  preset: SelectionMenuPreset,
  ctx: SelectionMenuContext,
): SelectionMenuLayout => {
  const primary = LAYOUTS[preset].primary.filter((a) => isAvailable(a, ctx));
  const overflow = LAYOUTS[preset].overflow.filter((a) => isAvailable(a, ctx));
  return primary.length > 0 ? { primary, overflow } : { primary: overflow, overflow: [] };
};

export const isActionActive = (action: SelectionAction, state: EditorFormatState): boolean => {
  switch (action) {
    case 'bold':
      return state.bold;
    case 'italic':
      return state.italic;
    case 'heading2':
      return state.heading === 2;
    case 'heading3':
      return state.heading === 3;
    case 'heading4':
      return state.heading === 4;
    case 'citation':
      return state.citation;
    case 'bulletList':
      return state.bulletList;
    case 'orderedList':
      return state.orderedList;
    case 'highlight':
      return state.highlight !== null;
    default:
      return false;
  }
};

export const ACTION_LABELS: Readonly<Record<SelectionAction, TranslationKey>> = {
  bold: 'editor.mark.bold',
  italic: 'editor.mark.italic',
  heading2: 'editor.selection.heading',
  heading3: 'editor.selection.subheading',
  heading4: 'editor.selection.minorHeading',
  citation: 'editor.citation',
  bulletList: 'editor.selection.list',
  orderedList: 'editor.list.ordered',
  highlight: 'editor.highlight.button',
  link: 'editor.selection.link',
  comment: 'editor.bubble.comment',
  propose: 'editor.bubble.propose',
};
