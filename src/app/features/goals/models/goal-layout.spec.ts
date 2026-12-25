import { describe, expect, it } from 'vitest';

import { constellationShape, layoutSky, linkSteps, placeSteps } from './goal-layout';
import type { GoalStep } from './goal.types';

const step = (id: string, extra: Partial<GoalStep> = {}): GoalStep => ({
  id,
  title: id,
  done: false,
  ...extra,
});

describe('placeSteps', () => {
  it('keeps the position a step was saved with', () => {
    const [placed] = placeSteps('g1', [step('a', { x: 12, y: 80 })]);
    expect(placed).toMatchObject({ id: 'a', x: 12, y: 80 });
  });

  it('spreads steps without a position left to right, always in the same place', () => {
    const steps = ['a', 'b', 'c', 'd'].map((id) => step(id));
    const placed = placeSteps('g1', steps);
    const xs = placed.map((s) => s.x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    expect(new Set(xs).size).toBe(4);
    expect(placed.every((s) => s.x >= 0 && s.x <= 100 && s.y >= 0 && s.y <= 100)).toBe(true);
    expect(placeSteps('g1', steps)).toEqual(placed);
  });
});

describe('linkSteps', () => {
  it('builds one link per extra step beyond the first (MST edge count)', () => {
    expect(
      linkSteps(
        placeSteps(
          'g1',
          ['a', 'b', 'c'].map((id) => step(id)),
        ),
      ),
    ).toHaveLength(2);
  });

  it('joins each step to its nearest one, whatever the order they were added in', () => {
    const steps = [
      step('left', { x: 10, y: 50 }),
      step('right', { x: 90, y: 50 }),
      step('middle', { x: 50, y: 50 }),
    ];
    const keys = linkSteps(placeSteps('g1', steps)).map((l) => l.key);
    expect(keys).toEqual(['left|middle', 'middle|right']);
  });

  it('produces no links without steps', () => {
    expect(linkSteps([])).toHaveLength(0);
  });
});

describe('constellationShape', () => {
  it('shows a lone star for a goal without steps', () => {
    const shape = constellationShape('g1', []);
    expect(shape.stars).toHaveLength(1);
    expect(shape.links).toHaveLength(0);
  });
});

describe('layoutSky', () => {
  const goals = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `goal-${i}` }));

  it('gives every goal its own cell', () => {
    const { columns, rows, centers } = layoutSky(goals(7), 600);
    const cells = [...centers.values()].map(
      (c) => `${Math.floor((c.x / 100) * columns)}:${Math.floor((c.y / 100) * rows)}`,
    );
    expect(new Set(cells).size).toBe(7);
  });

  it('uses a single column when the sky is narrow', () => {
    expect(layoutSky(goals(4), 300).columns).toBe(1);
  });

  it('leaves a dragged goal where it was dropped and keeps the others off its cell', () => {
    const wallCenter = { x: 20, y: 20 };
    const { columns, rows, centers } = layoutSky([{ id: 'moved', wallCenter }, ...goals(3)], 600);
    expect(centers.get('moved')).toEqual(wallCenter);
    const inFirstCell = [...centers.values()].filter(
      (c) => c.x < 100 / columns && c.y < 100 / rows,
    );
    expect(inFirstCell).toEqual([wallCenter]);
  });
});
