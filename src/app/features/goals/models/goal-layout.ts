import type { GoalStep, GoalSummary } from './goal.types';

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Link {
  readonly key: string;
  readonly a: Point;
  readonly b: Point;
}

export interface PlacedStep extends Point {
  readonly id: string;
  readonly title: string;
  readonly done: boolean;
}

// Steps without a saved position follow one of these outlines, in order.
const OUTLINES: readonly (readonly number[])[] = [
  [0.7, 0, 0.4, 1, 0.2, 0.75],
  [0, 1, 0.5, 0.05, 0.85, 0.3],
];

// Where each step sits in the goal's own canvas (0-100 on both axes), shared by the
// editor and the sky so a constellation looks the same in both.
export const placeSteps = (goalId: string, steps: readonly GoalStep[]): readonly PlacedStep[] => {
  const outline = OUTLINES[hashStr(goalId) % OUTLINES.length] ?? [];
  const n = steps.length;
  const span = Math.min(72, (n - 1) * 24);
  return steps.map((s, i) => {
    const base = { id: s.id, title: s.title, done: s.done };
    if (typeof s.x === 'number' && typeof s.y === 'number') return { ...base, x: s.x, y: s.y };
    const x = n < 2 ? 50 : 50 - span / 2 + (i / (n - 1)) * span;
    return { ...base, x, y: 25 + (outline[i % outline.length] ?? 0.5) * 50 };
  });
};

// why: a minimum spanning tree draws one connected shape with the shortest lines,
//      whatever the order the steps were added in.
export const linkSteps = (steps: readonly PlacedStep[]): readonly Link[] => {
  const [first, ...rest] = steps;
  if (!first) return [];
  const inTree = [first];
  const out: Link[] = [];
  while (rest.length > 0) {
    let best = { a: first, i: 0, d: Infinity };
    for (const a of inTree) {
      rest.forEach((b, i) => {
        const d = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
        if (d < best.d) best = { a, i, d };
      });
    }
    const [b] = rest.splice(best.i, 1);
    if (!b) break;
    inTree.push(b);
    out.push({ key: `${best.a.id}|${b.id}`, a: best.a, b });
  }
  return out;
};

/** Width of a constellation in the sky, in px, before the name under it. */
export const SHAPE_WIDTH = 280;
const HALO = 22;

export interface Shape {
  readonly height: number;
  readonly stars: readonly PlacedStep[];
  readonly links: readonly Link[];
}

// The goal's canvas cropped to its stars, in px of a SHAPE_WIDTH-wide box.
export const constellationShape = (goalId: string, steps: readonly GoalStep[]): Shape => {
  if (steps.length === 0) {
    const lone = { id: '', title: '', done: false, x: SHAPE_WIDTH / 2, y: HALO };
    return { height: HALO * 2, stars: [lone], links: [] };
  }
  const placed = placeSteps(goalId, steps);
  const xs = placed.map((s) => s.x);
  const ys = placed.map((s) => s.y);
  const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
  const top = Math.min(...ys);
  const stars = placed.map((s) => ({
    ...s,
    x: SHAPE_WIDTH / 2 + ((s.x - midX) * (SHAPE_WIDTH - HALO * 2)) / 80,
    y: HALO + (s.y - top) * 1.5,
  }));
  return {
    height: HALO * 2 + (Math.max(...ys) - top) * 1.5,
    stars,
    links: linkSteps(stars),
  };
};

const MIN_CELL_WIDTH = 170;
export const SKY_ROW_HEIGHT = 200;
const COMFORTABLE_ROW = 260;

export interface SkyLayout {
  readonly columns: number;
  readonly rows: number;
  /** Center of each goal, in % of the sky. */
  readonly centers: ReadonlyMap<string, Point>;
}

// Goals the user dragged stay where they were left; the others take the free cells of a
// grid, so names never land on top of each other.
export const layoutSky = (
  goals: readonly Pick<GoalSummary, 'id' | 'wallCenter'>[],
  width: number,
  height = 0,
): SkyLayout => {
  const n = goals.length;
  const columns = Math.max(
    1,
    Math.min(Math.floor(width / MIN_CELL_WIDTH), Math.ceil(Math.sqrt(n))),
  );
  const loose = goals.filter((g) => !g.wallCenter);
  let rows = Math.max(1, Math.ceil(n / columns));
  let free: Point[] = [];
  const cellOf = (p: Point): number => {
    const col = Math.min(columns - 1, Math.floor((p.x / 100) * columns));
    return Math.min(rows - 1, Math.floor((p.y / 100) * rows)) * columns + col;
  };
  for (; ; rows++) {
    const taken = new Set(goals.flatMap((g) => (g.wallCenter ? [cellOf(g.wallCenter)] : [])));
    free = [];
    for (let i = 0; i < rows * columns; i++) {
      if (!taken.has(i)) free.push({ x: i % columns, y: Math.floor(i / columns) });
    }
    if (free.length >= loose.length) break;
  }
  const centers = new Map<string, Point>();
  for (const g of goals) if (g.wallCenter) centers.set(g.id, g.wallCenter);
  // why: in a tall sky a few goals would drift to the top and bottom edges.
  const squeeze = height > 0 ? Math.min(1, (rows * COMFORTABLE_ROW) / height) : 1;
  loose.forEach((g, i) => {
    const cell = free[i] ?? { x: 0, y: 0 };
    // why: a little jitter so the grid doesn't show.
    const h = hashStr(g.id);
    const dy = ((h % 100) / 100 - 0.5) * 0.2;
    centers.set(g.id, {
      x: ((cell.x + 0.5) / columns) * 100,
      y: 50 + (((cell.y + 0.5 + dy) / rows) * 100 - 50) * squeeze,
    });
  });
  return { columns, rows, centers };
};

// why: djb2 — a stable number per id, so shapes don't change between visits.
export const hashStr = (s: string): number => {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return h >>> 0;
};
