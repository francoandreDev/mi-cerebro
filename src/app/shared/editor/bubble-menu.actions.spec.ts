import { describe, expect, it } from 'vitest';

import { selectionMenuFor, type SelectionMenuPreset } from './bubble-menu.actions';

const all = { editable: true, comments: true, proposing: false };
const flat = (preset: SelectionMenuPreset, ctx = all): readonly string[] => {
  const menu = selectionMenuFor(preset, ctx);
  return [...menu.primary, ...menu.overflow];
};

describe('selectionMenuFor', () => {
  it('offers the same actions in both presets, only arranged differently', () => {
    expect([...flat('default')].sort()).toEqual([...flat('book')].sort());
    expect(selectionMenuFor('book', all).primary).toContain('comment');
    expect(selectionMenuFor('default', all).primary).toContain('highlight');
  });

  it('only offers commenting on a read-only document', () => {
    expect(flat('default', { ...all, editable: false })).toEqual(['comment']);
    expect(selectionMenuFor('default', { ...all, editable: false }).primary).toEqual(['comment']);
  });

  it('is empty when read-only and without comments', () => {
    expect(flat('book', { editable: false, comments: false, proposing: false })).toEqual([]);
  });

  it('hides comment and propose while a proposal is being captured', () => {
    const actions = flat('book', { ...all, proposing: true });
    expect(actions).not.toContain('comment');
    expect(actions).not.toContain('propose');
    expect(actions).toContain('bold');
  });
});
