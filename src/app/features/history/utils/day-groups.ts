import type { Translate } from '@core/versioning/change-summary';
import { shortDate } from '@shared/utils/short-date';

export interface DayGroup<T> {
  readonly key: string;
  readonly label: string;
  readonly items: readonly T[];
}

const DAY_MS = 86_400_000;

/** "2026-12-25" in the person's time zone. */
const dayKey = (date: Date, zone: string): string =>
  date.toLocaleDateString('sv-SE', { timeZone: zone });

export function timeOf(date: Date, zone: string): string {
  return date.toLocaleTimeString('es-AR', {
    timeZone: zone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
}

export function dayLabel(date: Date, now: Date, zone: string, t: Translate): string {
  const key = dayKey(date, zone);
  if (key === dayKey(now, zone)) return t('backup.history.today');
  if (key === dayKey(new Date(now.getTime() - DAY_MS), zone)) return t('backup.history.yesterday');
  const label = shortDate(date, 'long', now, zone);
  const year = key.slice(0, 4);
  return year === dayKey(now, zone).slice(0, 4) ? label : `${label} de ${year}`;
}

export function groupByDay<T extends { readonly date: Date }>(
  items: readonly T[],
  now: Date,
  zone: string,
  t: Translate,
): readonly DayGroup<T>[] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = dayKey(item.date, zone);
    const group = groups.get(key);
    if (group) group.push(item);
    else groups.set(key, [item]);
  }
  return [...groups].map(([key, list]) => ({
    key,
    label: dayLabel(list[0]!.date, now, zone, t),
    items: list,
  }));
}
