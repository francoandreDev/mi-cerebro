import type { JSONContent } from '@tiptap/core';

import { emptyDoc } from '../models/list.types';
import { appendListItem } from './append-list-item';
import { buildListPreview } from './list-preview';

const paragraph = (text: string): JSONContent => ({
  type: 'paragraph',
  content: [{ type: 'text', text }],
});

describe('appendListItem', () => {
  it('fills the blank item of a new list, then keeps appending in order', () => {
    const one = appendListItem(emptyDoc(), 'Pan');
    const two = appendListItem(one, 'Leche');
    expect(two.content?.[0]?.content).toHaveLength(2);
    expect(buildListPreview(two).items).toEqual(['Pan', 'Leche']);
  });

  it('uses the last list and leaves the text around it alone', () => {
    const body: JSONContent = {
      type: 'doc',
      content: [
        { type: 'orderedList', content: [{ type: 'listItem', content: [paragraph('uno')] }] },
        paragraph('medio'),
        { type: 'bulletList', content: [{ type: 'listItem', content: [paragraph('dos')] }] },
        paragraph('final'),
      ],
    };
    const out = appendListItem(body, 'tres');
    expect(out.content?.map((b) => b.type)).toEqual([
      'orderedList',
      'paragraph',
      'bulletList',
      'paragraph',
    ]);
    expect(out.content?.[2]?.content).toHaveLength(2);
    expect(body.content?.[2]?.content).toHaveLength(1);
  });

  it('creates a list when the document has none', () => {
    const out = appendListItem({ type: 'doc', content: [paragraph('hola')] }, 'uno');
    expect(out.content?.map((b) => b.type)).toEqual(['paragraph', 'bulletList']);
  });
});
