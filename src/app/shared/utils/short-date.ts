// Short Spanish dates of the redesign boards. Pure functions: `now` and
// `timezone` come from the caller so they can be tested without a clock.

export type ShortDateMode =
  /** Edit stamp in a list: "11:39", "ayer", "21 dic", "21 dic 2025". */
  | 'stamp'
  /** Elapsed time: "ahora", "hace 5 min", "hace 1 h", "ayer", "21 dic". */
  | 'ago'
  /** Calendar day: "Hoy", "Mañana", "Ayer", "Domingo", "6 ene". */
  | 'day'
  /** Day plus time: "14:40", "Mañana, 13:40", "Lunes, 14:40", "6 ene, 9:00". */
  | 'when'
  /** Deadline: "Vence hoy", "Queda 1 día", "Quedan 5 meses", "Vencida hace 2 días". */
  | 'left'
  /** Page heading: "Viernes 25 de diciembre". */
  | 'long';

export type ShortDateInput = string | number | Date;

interface Wall {
  readonly y: number;
  readonly m: number;
  readonly d: number;
  readonly time: string | null;
}

const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'] as const;
const MONTHS =
  'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(
    ' ',
  );
const WALL_RE = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?)?$/;
const DAY_MS = 86_400_000;

export function shortDate(
  value: ShortDateInput,
  mode: ShortDateMode,
  now: Date,
  timezone: string,
): string {
  const wall = toWall(value, timezone);
  if (!wall) return String(value);
  const today = instantToWall(now, timezone);
  const diff = dayNumber(wall) - dayNumber(today);
  switch (mode) {
    case 'stamp':
      return stamp(wall, today, diff);
    case 'ago':
      return ago(value, wall, today, diff, now);
    case 'day':
      return day(wall, today, diff);
    case 'when':
      return when(wall, today, diff);
    case 'left':
      return left(diff);
    case 'long':
      return `${weekday(wall)} ${wall.d} de ${MONTHS[wall.m - 1]}`;
  }
}

// why: strings without an offset (due dates, reminder slots) are wall-clock
//      values the user typed; converting them to a timezone would move them.
const toWall = (value: ShortDateInput, timezone: string): Wall | null => {
  if (typeof value === 'string') {
    const m = WALL_RE.exec(value);
    if (m) {
      const time = m[4] === undefined ? null : `${Number(m[4])}:${m[5]}`;
      return { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]), time };
    }
  }
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : instantToWall(date, timezone);
};

const FORMATTERS = new Map<string, Intl.DateTimeFormat>();

const formatterFor = (timezone: string): Intl.DateTimeFormat => {
  let fmt = FORMATTERS.get(timezone);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
    FORMATTERS.set(timezone, fmt);
  }
  return fmt;
};

const instantToWall = (date: Date, timezone: string): Wall => {
  const parts = formatterFor(timezone).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes): number =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  const minute = String(get('minute')).padStart(2, '0');
  return { y: get('year'), m: get('month'), d: get('day'), time: `${get('hour')}:${minute}` };
};

const dayNumber = (w: Wall): number => Math.round(Date.UTC(w.y, w.m - 1, w.d) / DAY_MS);

const weekday = (w: Wall): string => DAYS[new Date(Date.UTC(w.y, w.m - 1, w.d)).getUTCDay()] ?? '';

const dayMonth = (w: Wall, today: Wall): string => {
  const base = `${w.d} ${(MONTHS[w.m - 1] ?? '').slice(0, 3)}`;
  return w.y === today.y || Math.abs(dayNumber(w) - dayNumber(today)) < 180
    ? base
    : `${base} ${w.y}`;
};

const stamp = (w: Wall, today: Wall, diff: number): string => {
  if (diff === 0) return w.time ?? 'hoy';
  if (diff === -1) return 'ayer';
  return dayMonth(w, today);
};

const ago = (value: ShortDateInput, w: Wall, today: Wall, diff: number, now: Date): string => {
  if (diff !== 0 || w.time === null) return stamp(w, today, diff);
  const minutes = Math.floor((now.getTime() - new Date(value).getTime()) / 60_000);
  if (minutes < 1) return 'ahora';
  return minutes < 60 ? `hace ${minutes} min` : `hace ${Math.floor(minutes / 60)} h`;
};

const day = (w: Wall, today: Wall, diff: number): string => {
  if (diff === 0) return 'Hoy';
  if (diff === 1) return 'Mañana';
  if (diff === -1) return 'Ayer';
  return diff > 1 && diff < 7 ? weekday(w) : dayMonth(w, today);
};

const when = (w: Wall, today: Wall, diff: number): string => {
  if (w.time === null) return day(w, today, diff);
  return diff === 0 ? w.time : `${day(w, today, diff)}, ${w.time}`;
};

const span = (days: number): { readonly n: number; readonly unit: string } => {
  if (days < 60) return { n: days, unit: days === 1 ? 'día' : 'días' };
  if (days < 730) return { n: Math.round(days / 30.4), unit: 'meses' };
  return { n: Math.round(days / 365), unit: 'años' };
};

const left = (diff: number): string => {
  if (diff === 0) return 'Vence hoy';
  const { n, unit } = span(Math.abs(diff));
  if (diff < 0) return `Vencida hace ${n} ${unit}`;
  return `${n === 1 ? 'Queda' : 'Quedan'} ${n} ${unit}`;
};
