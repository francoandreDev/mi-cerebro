import { Pipe, inject, type PipeTransform } from '@angular/core';

import { SettingsService } from '@core/settings/settings.service';
import { shortDate, type ShortDateMode } from '@shared/utils/short-date';

const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

@Pipe({ name: 'mcDate', standalone: true, pure: false })
export class McDatePipe implements PipeTransform {
  private readonly settings = inject(SettingsService);

  transform(value: string | Date | number | null | undefined, relative = false): string {
    if (value === null || value === undefined || value === '') return '';
    const resolved = resolveDate(value, this.settings.timezone());
    if (!resolved) return String(value);
    const [absolute, anchor] = resolved;
    if (!relative) return absolute;
    const rel = relativeEs(anchor, new Date());
    return rel ? `${absolute} (${rel})` : absolute;
  }
}

// why: impure like mcDate — the text depends on the clock and on the timezone setting.
@Pipe({ name: 'mcShortDate', standalone: true, pure: false })
export class McShortDatePipe implements PipeTransform {
  private readonly settings = inject(SettingsService);

  transform(
    value: string | Date | number | null | undefined,
    mode: ShortDateMode = 'stamp',
  ): string {
    if (value === null || value === undefined || value === '') return '';
    return shortDate(value, mode, new Date(), this.settings.timezone());
  }
}

const resolveDate = (
  value: string | Date | number,
  timezone: string,
): readonly [string, Date] | null => {
  if (typeof value === 'string' && DATE_ONLY_RE.test(value)) {
    // why: date-only inputs (deadline, deletedAt buckets) carry no time
    //      precision — applying a timezone would imply data that doesn't
    //      exist.
    return [formatDateOnly(value), new Date(`${value}T00:00:00Z`)];
  }
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return [formatInTimezone(date, timezone), date];
};

const formatDateOnly = (iso: string): string => {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

const DATETIME_FMT_CACHE = new Map<string, Intl.DateTimeFormat>();

const formatterFor = (timezone: string): Intl.DateTimeFormat => {
  const cached = DATETIME_FMT_CACHE.get(timezone);
  if (cached) return cached;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  DATETIME_FMT_CACHE.set(timezone, fmt);
  return fmt;
};

const formatInTimezone = (date: Date, timezone: string): string => {
  const parts = formatterFor(timezone).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((p) => p.type === type)?.value ?? '00';
  return `${get('day')}/${get('month')}/${get('year')} ${get('hour')}:${get('minute')}:${get('second')}`;
};

interface DurationParts {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const calendarDiff = (from: Date, to: Date): DurationParts => {
  let years = to.getUTCFullYear() - from.getUTCFullYear();
  let months = to.getUTCMonth() - from.getUTCMonth();
  let days = to.getUTCDate() - from.getUTCDate();
  let hours = to.getUTCHours() - from.getUTCHours();
  let minutes = to.getUTCMinutes() - from.getUTCMinutes();
  let seconds = to.getUTCSeconds() - from.getUTCSeconds();
  if (seconds < 0) {
    minutes -= 1;
    seconds += 60;
  }
  if (minutes < 0) {
    hours -= 1;
    minutes += 60;
  }
  if (hours < 0) {
    days -= 1;
    hours += 24;
  }
  if (days < 0) {
    months -= 1;
    const borrowMonth = (to.getUTCMonth() + 11) % 12;
    const borrowYear = to.getUTCFullYear() - (to.getUTCMonth() === 0 ? 1 : 0);
    days += daysInMonth(borrowYear, borrowMonth);
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days, hours, minutes, seconds };
};

const daysInMonth = (year: number, monthZero: number): number =>
  new Date(Date.UTC(year, monthZero + 1, 0)).getUTCDate();

// why: formato compacto — sólo la unidad más grande aplicable (d/h/min),
// evita textos larguísimos como "hace 1 hora 49 minutos y 33 segundos".
// Ningún call site de mcDate (notes/history/reminders/trash) necesita el
// desglose completo, así que no se agrega un flag "compact" — es el único
// comportamiento del pipe.
const COMPACT_UNITS: readonly (readonly [keyof DurationParts, string])[] = [
  ['years', 'a'],
  ['months', 'm'],
  ['days', 'd'],
  ['hours', 'h'],
  ['minutes', 'min'],
];

const formatDurationCompact = (parts: DurationParts): string => {
  for (const [key, suffix] of COMPACT_UNITS) {
    const n = parts[key];
    if (n > 0) return `${n}${suffix}`;
  }
  return '';
};

const relativeEs = (date: Date, now: Date): string => {
  const past = date.getTime() <= now.getTime();
  const [from, to] = past ? [date, now] : [now, date];
  const compact = formatDurationCompact(calendarDiff(from, to));
  if (!compact) return past ? 'hace unos segundos' : 'en unos segundos';
  return past ? `hace ${compact}` : `en ${compact}`;
};
