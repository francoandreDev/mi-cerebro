// Pure placement math for boxes that float next to a piece of text. All
// coordinates are viewport-relative, matching the top layer they render in.

export interface FloatingBox {
  readonly top: number;
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
}

export interface FloatingAnchor {
  /** Line where the anchored text starts. */
  readonly first: FloatingBox;
  /** Line where it ends — same as `first` for single-line anchors. */
  readonly last: FloatingBox;
  /** Visible area the text is scrolled/paginated in. */
  readonly clip: FloatingBox;
}

export interface FloatingSize {
  readonly width: number;
  readonly height: number;
}

export interface FloatingPlacement {
  readonly top: number;
  readonly left: number;
  readonly visible: boolean;
}

export type FloatingSide = 'above' | 'below';

const GAP = 8;
const MARGIN = 8;

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(value, max));

const intersects = (a: FloatingBox, b: FloatingBox): boolean =>
  a.bottom > b.top && a.top < b.bottom && a.right >= b.left && a.left <= b.right;

export const placeFloating = (
  anchor: FloatingAnchor,
  size: FloatingSize,
  viewport: FloatingSize,
  prefer: FloatingSide,
): FloatingPlacement => {
  // why: in a paginated book the selection can start on a page that is not on
  //      screen — anchor to whichever end the reader can actually see.
  const firstVisible = intersects(anchor.first, anchor.clip);
  const lastVisible = intersects(anchor.last, anchor.clip);
  const first = firstVisible ? anchor.first : anchor.last;
  const last = lastVisible ? anchor.last : anchor.first;

  const above = first.top - GAP - size.height;
  const below = last.bottom + GAP;
  const fitsAbove = above >= MARGIN;
  const fitsBelow = below + size.height <= viewport.height - MARGIN;
  const useAbove = prefer === 'above' ? fitsAbove || !fitsBelow : !fitsBelow && fitsAbove;

  const left = useAbove || last.top === first.top ? first.left : last.left;
  return {
    top: clamp(useAbove ? above : below, MARGIN, viewport.height - size.height - MARGIN),
    left: clamp(left, MARGIN, viewport.width - size.width - MARGIN),
    visible: firstVisible || lastVisible,
  };
};
