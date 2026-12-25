// Reads a day written at the end of a quick-add title: "Llamar al seguro mañana",
// "Renovar el pasaporte el 6 de enero", "Turno para el viernes". Pure: `today` is a
// YYYY-MM-DD day in the user's timezone and so is the result. Titles without a
// recognized ending come back untouched.
export interface TitleDate {
  readonly title: string;
  readonly date: string | null;
}

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const OFFSETS: Readonly<Record<string, number>> = { hoy: 0, manana: 1, 'pasado manana': 2 };
const MAX_WORDS = 4;
const LINKING = new Set(['para', 'el', 'este', 'proximo']);
// why: "a la mañana" is a time of day and "la película del domingo" names the film,
//      not a due date — eating those words would mangle the title.
const NOT_A_DATE_AFTER = new Set(['la', 'esta', 'del', 'de', 'los', 'cada']);

export const splitTitleDate = (raw: string, today: string): TitleDate => {
  const words = raw.trim().split(/\s+/);
  for (let n = Math.min(MAX_WORDS, words.length - 1); n >= 1; n--) {
    const date = parseDay(plain(words.slice(-n).join(' ')), today);
    if (!date) continue;
    const rest = words.slice(0, -n);
    if (NOT_A_DATE_AFTER.has(plain(rest.at(-1) ?? ''))) continue;
    while (rest.length > 1 && LINKING.has(plain(rest.at(-1) ?? ''))) rest.pop();
    return { title: rest.join(' ').replace(/[,;:]$/, ''), date };
  }
  return { title: words.join(' '), date: null };
};

const plain = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const parseDay = (text: string, today: string): string | null => {
  const offset = OFFSETS[text];
  if (offset !== undefined) return addDays(today, offset);
  const weekday = WEEKDAYS.indexOf(text);
  if (weekday >= 0) return addDays(today, (weekday - utc(today).getUTCDay() + 7) % 7 || 7);
  const inDays = /^en (\d{1,3}) dias?$/.exec(text);
  if (inDays) return addDays(today, Number(inDays[1]));
  const numeric = /^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/.exec(text);
  if (numeric) return calendarDay(numeric[1], Number(numeric[2]), numeric[3], today);
  const named = /^(\d{1,2})(?: de)? ([a-z]{3,10})$/.exec(text);
  if (!named) return null;
  const name = named[2] ?? '';
  const month = MONTHS.indexOf(name.slice(0, 3)) + 1;
  return month > 0 && (name.length === 3 || FULL_MONTH.test(name))
    ? calendarDay(named[1], month, undefined, today)
    : null;
};

const FULL_MONTH =
  /^(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)$/;

const calendarDay = (
  day: string | undefined,
  month: number,
  year: string | undefined,
  today: string,
): string | null => {
  const build = (y: number): string | null => {
    const iso = `${y}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const d = utc(iso);
    return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso ? null : iso;
  };
  if (year) return build(Number(year));
  const thisYear = Number(today.slice(0, 4));
  const candidate = build(thisYear);
  return candidate !== null && candidate >= today ? candidate : build(thisYear + 1);
};

const utc = (iso: string): Date => new Date(`${iso}T00:00:00Z`);

const addDays = (iso: string, n: number): string => {
  const d = utc(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
