import type { JSONContent } from '@tiptap/core';

const LIST_TYPES = new Set(['bulletList', 'orderedList']);

const isBlankItem = (item: JSONContent | undefined): boolean =>
  item?.type === 'listItem' &&
  (item.content ?? []).every((block) => block.type === 'paragraph' && !block.content?.length);

// Adds `text` as the last item of the last list in the document, so new items land
// where the board shows them. Text without any list gets a new one at the end.
export const appendListItem = (body: JSONContent, text: string): JSONContent => {
  const item: JSONContent = {
    type: 'listItem',
    content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
  };
  const blocks = [...(body.content ?? [])];
  const at = blocks.map((b) => LIST_TYPES.has(b.type ?? '')).lastIndexOf(true);
  const list = blocks[at];
  if (!list) return { ...body, content: [...blocks, { type: 'bulletList', content: [item] }] };
  // why: a new list is created with one blank item; filling it beats leaving a hole.
  const items = list.content ?? [];
  const kept = isBlankItem(items.at(-1)) ? items.slice(0, -1) : items;
  blocks[at] = { ...list, content: [...kept, item] };
  return { ...body, content: blocks };
};
