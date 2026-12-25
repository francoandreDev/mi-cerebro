import { describe, expect, it } from 'vitest';

import { placeFloating, type FloatingAnchor, type FloatingBox } from './floating.utils';

const box = (left: number, top: number, width = 100, height = 20): FloatingBox => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});
const viewport = { width: 1000, height: 800 };
const size = { width: 300, height: 40 };
const anchorOf = (
  first: FloatingBox,
  last = first,
  clip = box(0, 0, 1000, 800),
): FloatingAnchor => ({ first, last, clip });

describe('placeFloating', () => {
  it('sits above the first line, aligned to its start', () => {
    expect(placeFloating(anchorOf(box(200, 400)), size, viewport, 'above')).toEqual({
      top: 352,
      left: 200,
      visible: true,
    });
  });

  it('flips below when there is no room above', () => {
    const p = placeFloating(anchorOf(box(200, 10)), size, viewport, 'above');
    expect(p.top).toBe(38);
  });

  it('flips above when it prefers below and there is no room', () => {
    const p = placeFloating(anchorOf(box(200, 770)), size, viewport, 'below');
    expect(p.top).toBe(722);
  });

  it('never leaves the viewport horizontally', () => {
    expect(placeFloating(anchorOf(box(950, 400)), size, viewport, 'above').left).toBe(692);
    expect(placeFloating(anchorOf(box(-20, 400)), size, viewport, 'above').left).toBe(8);
  });

  it('anchors to the visible end when the start is on another page', () => {
    const page = box(500, 100, 400, 600);
    const p = placeFloating(anchorOf(box(100, 300), box(600, 200), page), size, viewport, 'above');
    expect(p).toEqual({ top: 152, left: 600, visible: true });
  });

  it('reports itself hidden when no end is on the visible page', () => {
    const page = box(500, 100, 400, 600);
    expect(
      placeFloating(anchorOf(box(100, 300), undefined, page), size, viewport, 'above').visible,
    ).toBe(false);
  });
});
