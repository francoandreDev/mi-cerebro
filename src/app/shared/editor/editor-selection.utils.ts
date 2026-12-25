// 13f — Selection helpers for the editor's overlays: where the selected text
// (or a comment cloud) sits on screen, and which block(s) it belongs to. Pure
// functions so the component doesn't carry geometry math in its body.

import type { Editor } from '@tiptap/core';
import type { ResolvedPos } from '@tiptap/pm/model';

import { BLOCK_ID_ATTR } from '@core/tiptap/block-id/block-id.types';
import type { CommentSpan } from '@core/versioning/comments.types';

import type { FloatingAnchor, FloatingBox } from './floating.utils';

const toBox = (r: FloatingBox): FloatingBox => ({
  top: r.top,
  bottom: r.bottom,
  left: r.left,
  right: r.right,
});

// why: the innermost scroller is not enough — a book page clips through its
//      spread, notes through the shell's scroll area — so every clipping
//      ancestor narrows the visible area.
export const clippingAncestors = (el: HTMLElement): readonly HTMLElement[] => {
  const out: HTMLElement[] = [];
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const cs = getComputedStyle(p);
    if (cs.display !== 'contents' && (cs.overflowX !== 'visible' || cs.overflowY !== 'visible')) {
      out.push(p);
    }
  }
  return out;
};

export const visibleArea = (clippers: readonly HTMLElement[]): FloatingBox => {
  const start: FloatingBox = {
    top: 0,
    left: 0,
    right: window.innerWidth,
    bottom: window.innerHeight,
  };
  return clippers.reduce((acc, el) => {
    const r = el.getBoundingClientRect();
    return {
      top: Math.max(acc.top, r.top),
      left: Math.max(acc.left, r.left),
      right: Math.min(acc.right, r.right),
      bottom: Math.min(acc.bottom, r.bottom),
    };
  }, start);
};

export const selectionAnchor = (editor: Editor, clip: FloatingBox): FloatingAnchor => {
  const { from, to } = editor.state.selection;
  return {
    first: toBox(editor.view.coordsAtPos(from, 1)),
    last: toBox(editor.view.coordsAtPos(to, -1)),
    clip,
  };
};

// why: entity-level comments have no cloud in the text — fall back to the top
//      of the editor so their popover still opens somewhere sensible.
export const cloudAnchor = (
  host: HTMLElement,
  commentId: string | null,
  clip: FloatingBox,
): FloatingAnchor => {
  const cloud = commentId
    ? host.querySelector(`.mc-comment-cloud[data-comment-id="${commentId}"]`)
    : null;
  if (cloud) {
    const box = toBox(cloud.getBoundingClientRect());
    return { first: box, last: box, clip };
  }
  const top = Math.max(host.getBoundingClientRect().top, clip.top);
  const box = { top, bottom: top, left: clip.left, right: clip.right };
  return { first: box, last: box, clip };
};

export const blockIdAtSelection = (editor: Editor): string | null => {
  const { $from } = editor.state.selection;
  for (let depth = $from.depth; depth >= 0; depth--) {
    const node = $from.node(depth);
    const id = node.attrs?.[BLOCK_ID_ATTR] as string | undefined;
    if (id) return id;
  }
  return null;
};

// 13g-i — Offsets of the current selection relative to the start of the
// block's content. Returns null when the selection is empty or doesn't sit
// inside a block with an id. Both endpoints are clamped to the block.
export const rangeWithinBlockAtSelection = (
  editor: Editor,
): { from: number; to: number } | null => {
  const sel = editor.state.selection;
  if (sel.from === sel.to) return null;
  const $from = sel.$from;
  for (let depth = $from.depth; depth >= 0; depth--) {
    const node = $from.node(depth);
    const id = node.attrs?.[BLOCK_ID_ATTR] as string | undefined;
    if (!id) continue;
    const blockContentStart = $from.start(depth);
    const blockContentEnd = blockContentStart + node.content.size;
    const from = Math.max(0, sel.from - blockContentStart);
    const to = Math.max(
      from,
      Math.min(blockContentEnd - blockContentStart, sel.to - blockContentStart),
    );
    if (to <= from) return null;
    return { from, to };
  }
  return null;
};

// 19.16e-iii — Span of the current selection when it crosses two or more
// blocks. Returns null when the selection is empty or confined to a single
// block (the existing `rangeWithinBlockAtSelection` path handles that
// case). Each endpoint's offset is relative to its own block's content
// start, clamped to that block's bounds.
export const blockSpanAtSelection = (editor: Editor): CommentSpan | null => {
  const sel = editor.state.selection;
  if (sel.from === sel.to) return null;
  const start = blockBoundsAt(sel.$from);
  if (!start) return null;
  const end = blockBoundsAt(editor.state.doc.resolve(sel.to));
  if (!end || start.id === end.id) return null;
  return {
    startBlockId: start.id,
    startOffset: Math.max(0, sel.from - start.contentStart),
    endBlockId: end.id,
    endOffset: Math.max(0, Math.min(end.contentEnd - end.contentStart, sel.to - end.contentStart)),
  };
};

interface BlockBounds {
  readonly id: string;
  readonly contentStart: number;
  readonly contentEnd: number;
}

const blockBoundsAt = ($pos: ResolvedPos): BlockBounds | null => {
  for (let depth = $pos.depth; depth >= 0; depth--) {
    const node = $pos.node(depth);
    const id = node.attrs?.[BLOCK_ID_ATTR] as string | undefined;
    if (!id) continue;
    const contentStart = $pos.start(depth);
    return { id, contentStart, contentEnd: contentStart + node.content.size };
  }
  return null;
};
