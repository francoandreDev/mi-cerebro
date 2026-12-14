import type { NoteSummary } from '../models/note.types';

export type RecencyBucket = 'today' | 'yesterday' | 'week' | 'month' | 'older';

export interface RecencyGroup {
  readonly bucket: RecencyBucket;
  readonly items: readonly NoteSummary[];
}

const DAY_MS = 86_400_000;

const startOfDay = (d: Date): number =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

const bucketOf = (updatedAt: string, now: Date): RecencyBucket => {
  const t = Date.parse(updatedAt);
  if (Number.isNaN(t)) return 'older';
  const today = startOfDay(now);
  if (t >= today) return 'today';
  if (t >= today - DAY_MS) return 'yesterday';
  if (t >= today - 6 * DAY_MS) return 'week';
  if (t >= today - 29 * DAY_MS) return 'month';
  return 'older';
};

// why: `notes` arrives newest-first (the wall is a ticker); buckets keep that order inside
//      each group and empty buckets are dropped so no header sits over nothing.
export function groupByRecency(notes: readonly NoteSummary[], now: Date): RecencyGroup[] {
  const order: RecencyBucket[] = ['today', 'yesterday', 'week', 'month', 'older'];
  const map = new Map<RecencyBucket, NoteSummary[]>(order.map((b) => [b, []]));
  for (const n of notes) map.get(bucketOf(n.updatedAt, now))?.push(n);
  return order.flatMap((bucket) => {
    const items = map.get(bucket) ?? [];
    return items.length > 0 ? [{ bucket, items }] : [];
  });
}
