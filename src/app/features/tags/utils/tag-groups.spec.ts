import type { TaggedItem } from '@core/tags/tagged-item.types';

import { groupTagItems, summarizeGroups, type TagRowContext } from './tag-groups';

const ctx: TagRowContext = {
  t: (key, params) => `${key}${params ? JSON.stringify(params) : ''}`,
  date: (value, mode) => `${mode}:${value}`,
  today: '2026-12-25',
};

const task = (id: string, dueDates: string[], done = false): TaggedItem =>
  ({ kind: 'task', summary: { id, title: id, done, dueDates, tags: [] } }) as unknown as TaggedItem;
const note = (id: string): TaggedItem =>
  ({
    kind: 'note',
    summary: { id, title: id, preview: 'text', updatedAt: '2026-12-25', tags: [] },
  }) as unknown as TaggedItem;

describe('groupTagItems', () => {
  it('puts overdue tasks first and done tasks last', () => {
    const [group] = groupTagItems(
      [task('done', ['2026-12-01'], true), task('free', []), task('late', ['2026-12-20'])],
      ctx,
    );
    expect(group?.rows.map((r) => r.id)).toEqual(['late', 'free', 'done']);
    expect(group?.rows[0]?.overdue).toBe(true);
  });

  it('is not overdue while another due date is still ahead', () => {
    const [group] = groupTagItems([task('multi', ['2026-12-20', '2026-12-28'])], ctx);
    expect(group?.rows[0]).toMatchObject({ overdue: false, when: 'day:2026-12-28' });
  });

  it('keeps one group per kind with its detail', () => {
    const groups = groupTagItems([note('a'), note('b'), task('c', [])], ctx);
    expect(groups.map((g) => [g.kind, g.rows.length])).toEqual([
      ['note', 2],
      ['task', 1],
    ]);
    expect(groups[0]?.rows[0]).toMatchObject({ detail: 'text', done: null });
  });
});

describe('summarizeGroups', () => {
  it('joins the last kind with "y"', () => {
    const groups = groupTagItems([note('a'), task('b', []), task('c', [])], ctx);
    expect(summarizeGroups(groups, ctx)).toContain('tags.group.join');
    expect(summarizeGroups([], ctx)).toBe('');
  });
});
