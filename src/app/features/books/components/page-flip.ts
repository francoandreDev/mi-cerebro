// Three-dimensional page turn: snapshots of the current and the next spread are laid
// over the live text and rotated around the crease. Two-column layout only.

export type TurnDirection = 'forward' | 'backward';

interface FlipOptions {
  readonly direction: TurnDirection;
  readonly pages: HTMLElement;
  readonly spread: HTMLElement;
  readonly from: number;
  readonly to: number;
  readonly bandWidth: number;
  readonly pageWidth: number;
}

type Side = 'left' | 'right';

// Longer than both halves of the animation, in case `animationend` never fires.
const SAFETY_MS = 950;

/** Plays the turn; `land` runs under the overlay, right before it is removed. */
export const playPageFlip = (options: FlipOptions, land: () => void, done: () => void): void => {
  const overlay = buildOverlay(options);
  // why: Angular's emulated encapsulation scopes the CSS with a _ngcontent-XX
  //      attribute that elements created by hand don't get on their own.
  applyScopeAttr(options.spread, overlay);
  options.spread.appendChild(overlay);
  void overlay.getBoundingClientRect();
  overlay.classList.add('active');

  let finished = false;
  const finish = (): void => {
    if (finished) return;
    finished = true;
    land();
    requestAnimationFrame(() => {
      overlay.remove();
      done();
    });
  };
  overlay
    .querySelector('.flip-page.arriving')
    ?.addEventListener('animationend', finish, { once: true });
  setTimeout(finish, SAFETY_MS);
};

const buildOverlay = (o: FlipOptions): HTMLElement => {
  const moving: Side = o.direction === 'forward' ? 'right' : 'left';
  const arriving: Side = o.direction === 'forward' ? 'left' : 'right';
  const root = document.createElement('div');
  root.className = `flip-root ${o.direction}`;
  root.inert = true;
  root.setAttribute('aria-hidden', 'true');
  root.append(
    face(o, `flip-underlay ${moving}`, moving, o.to),
    face(o, `flip-page leaving ${moving}`, moving, o.from),
    face(o, `flip-page arriving ${arriving}`, arriving, o.to),
  );
  return root;
};

const face = (o: FlipOptions, className: string, side: Side, spread: number): HTMLElement => {
  const pane = document.createElement('div');
  pane.className = className;
  pane.style.width = `${o.pageWidth}px`;
  pane.style[side] = '0';
  pane.appendChild(snapshot(o, side, spread));
  return pane;
};

// why: the snapshot is anchored to the outer edge of a pane narrower than the
//      spread, so the visible column lands exactly on it, margin included.
const snapshot = (o: FlipOptions, side: Side, spread: number): HTMLElement => {
  const copy = o.pages.cloneNode(true) as HTMLElement;
  copy.classList.add('flip-snapshot');
  copy.style.width = `${o.spread.clientWidth}px`;
  copy.style.transform = `translateX(${-spread * o.bandWidth}px)`;
  copy.style[side] = '0';
  // why: cloning a form field drops what was typed in it (the chapter title).
  const typed = o.pages.querySelectorAll<HTMLTextAreaElement | HTMLInputElement>('textarea, input');
  copy
    .querySelectorAll<HTMLTextAreaElement | HTMLInputElement>('textarea, input')
    .forEach((field, i) => (field.value = typed[i]?.value ?? ''));
  return copy;
};

const applyScopeAttr = (sample: HTMLElement, target: HTMLElement): void => {
  const attr = Array.from(sample.attributes).find((a) => a.name.startsWith('_ngcontent-'))?.name;
  if (!attr) return;
  for (const el of [target, ...target.querySelectorAll(':scope > *, :scope > * > *')]) {
    el.setAttribute(attr, '');
  }
};
