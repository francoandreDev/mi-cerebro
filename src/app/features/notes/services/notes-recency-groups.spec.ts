import { describe, expect, it } from 'vitest';

import type { NoteSummary } from '../models/note.types';
import { groupByRecency } from './notes-recency-groups';

const note = (id: string, updatedAt: string): NoteSummary => ({
  id,
  title: id,
  updatedAt,
  tags: [],
  folder: '',
  position: id,
  preview: '',
  scheduledFor: null,
});

describe('groupByRecency', () => {
  const now = new Date(2026, 11, 14, 15, 0, 0);
  const at = (daysAgo: number): string => new Date(2026, 11, 14 - daysAgo, 9, 0, 0).toISOString();

  it('splits notes into recency buckets and drops empty ones', () => {
    const groups = groupByRecency(
      [note('a', at(0)), note('b', at(1)), note('c', at(3)), note('d', at(20)), note('e', at(90))],
      now,
    );
    expect(groups.map((g) => g.bucket)).toEqual(['today', 'yesterday', 'week', 'month', 'older']);
  });

  it('keeps input order inside a bucket', () => {
    const groups = groupByRecency([note('x', at(0)), note('y', at(0))], now);
    expect(groups[0]?.items.map((n) => n.id)).toEqual(['x', 'y']);
  });

  it('puts unparseable dates in older', () => {
    expect(groupByRecency([note('z', 'nope')], now)[0]?.bucket).toBe('older');
  });
});
