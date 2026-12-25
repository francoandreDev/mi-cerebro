import { describe, expect, it } from 'vitest';

import type { GoalSummary } from './goal.types';
import { byDeadline, goalTone, goalView } from './goal-view';

const NOW = new Date('2026-07-15T12:00:00.000Z');
const daysAgoIso = (days: number): string =>
  new Date(NOW.getTime() - days * 86_400_000).toISOString();

const goal = (overrides: Partial<GoalSummary>): GoalSummary => ({
  id: 'g1',
  title: 'Goal',
  deadline: null,
  completed: false,
  priority: 'med',
  progress: 0,
  reminder: { enabled: false, notifyOnDormant: false },
  lastProgressAt: daysAgoIso(0),
  updatedAt: daysAgoIso(0),
  tags: [],
  folder: '',
  position: '0',
  steps: [],
  stepsTotal: 0,
  stepsDone: 0,
  ...overrides,
});

const view = (overrides: Partial<GoalSummary>) =>
  goalView(goal(overrides), { now: NOW, timezone: 'UTC', dormantDays: 14 }, (key, params) =>
    params ? `${key}(${Object.values(params).join(',')})` : key,
  );

describe('goalView', () => {
  it('flags a goal as dormant when past the threshold, with or without steps', () => {
    const steps = [
      { id: 's1', title: 'a', done: false },
      { id: 's2', title: 'b', done: true },
    ];
    expect(view({ lastProgressAt: daysAgoIso(30) }).dormant).toBe(true);
    expect(view({ lastProgressAt: daysAgoIso(30), steps }).dormant).toBe(true);
  });

  it('never flags a completed goal as dormant regardless of age', () => {
    expect(view({ completed: true, lastProgressAt: daysAgoIso(400) }).dormant).toBe(false);
  });

  it('is not dormant when activity is within the threshold', () => {
    expect(view({ lastProgressAt: daysAgoIso(3) }).dormant).toBe(false);
  });

  it('says how many steps are done and how long is left', () => {
    const v = view({ deadline: '2026-08-04', stepsTotal: 3, stepsDone: 1 });
    expect(v.summary).toBe('goals.wall.stepsOf(1,3), quedan 20 días');
    expect(v.leftShort).toBe('20 días');
  });

  it('points at the first pending step', () => {
    const steps = [
      { id: 's1', title: 'a', done: true },
      { id: 's2', title: 'b', done: false },
    ];
    expect(view({ steps }).next?.id).toBe('s2');
    expect(view({ steps, completed: true }).next).toBeNull();
  });
});

describe('goalTone', () => {
  it('turns overdue only after the deadline instant', () => {
    expect(goalTone(goal({ deadline: '2026-07-14' }), NOW)).toBe('overdue');
    expect(goalTone(goal({ deadline: '2026-07-16' }), NOW)).toBe('soon');
    expect(goalTone(goal({ deadline: '2026-12-31' }), NOW)).toBe('calm');
    expect(goalTone(goal({ deadline: '2026-07-14', completed: true }), NOW)).toBe('completed');
  });
});

describe('byDeadline', () => {
  it('puts the closest deadline first, undated after it and completed last', () => {
    const list = [
      goal({ id: 'done', completed: true, deadline: '2026-07-16' }),
      goal({ id: 'undated' }),
      goal({ id: 'late', deadline: '2026-09-01' }),
      goal({ id: 'soon', deadline: '2026-07-20' }),
    ];
    expect(list.sort(byDeadline).map((g) => g.id)).toEqual(['soon', 'late', 'undated', 'done']);
  });
});
