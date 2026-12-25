export const pad2 = (n: number): string => n.toString().padStart(2, '0');

export const formatIsoDay = (date: Date): string =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

export const parseIsoDay = (iso: string): Date | null => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const date = new Date(y, m - 1, d);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const todayIso = (): string => formatIsoDay(new Date());

export const startOfMonth = (year: number, month: number): Date => new Date(year, month, 1);

export const endOfMonth = (year: number, month: number): Date => new Date(year, month + 1, 0);

export const addMonths = (
  year: number,
  month: number,
  delta: number,
): { year: number; month: number } => {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
};

export const addDays = (iso: string, delta: number): string => {
  const d = parseIsoDay(iso) ?? new Date();
  d.setDate(d.getDate() + delta);
  return formatIsoDay(d);
};

// why: Monday-start week to match buildMonthGrid's Mon..Sun grid.
export const startOfWeek = (iso: string): string => {
  const d = parseIsoDay(iso) ?? new Date();
  const dow = (d.getDay() + 6) % 7;
  return addDays(formatIsoDay(d), -dow);
};

export interface MonthDay {
  readonly iso: string;
  readonly day: number;
  readonly inMonth: boolean;
  readonly isWeekend: boolean;
}

// why: returns a Mon..Sun grid of 6 weeks (42 cells) so the layout never
//      jumps shape; cells outside the current month are flagged inMonth=false.
export const buildMonthGrid = (year: number, month: number): readonly MonthDay[] => {
  const first = startOfMonth(year, month);
  const dow = (first.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - dow);
  const cells: MonthDay[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const day = d.getDay();
    cells.push({
      iso: formatIsoDay(d),
      day: d.getDate(),
      inMonth: d.getMonth() === month,
      isWeekend: day === 0 || day === 6,
    });
  }
  return cells;
};

// why: the month view gives every row to its events, so weeks that belong entirely to
//      the next month are dropped; the year view keeps six rows to line its months up.
export const buildMonthWeeks = (year: number, month: number): readonly MonthDay[] => {
  const cells = buildMonthGrid(year, month);
  let length = cells.length;
  while (length > 7 && !cells[length - 7]?.inMonth) length -= 7;
  return cells.slice(0, length);
};

export const MONTH_NAMES_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
] as const;

export const WEEKDAY_SHORT_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'] as const;

const WEEKDAY_ES = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
] as const;

/** "Viernes 25" */
export const weekdayAndDay = (iso: string): string => {
  const d = parseIsoDay(iso);
  return d ? `${WEEKDAY_ES[d.getDay()]} ${d.getDate()}` : iso;
};

export interface WeekDay {
  readonly iso: string;
  readonly day: number;
  readonly weekday: string;
  readonly isWeekend: boolean;
}

export const buildWeekDays = (mondayIso: string): readonly WeekDay[] =>
  WEEKDAY_SHORT_ES.map((weekday, i) => {
    const iso = addDays(mondayIso, i);
    const d = parseIsoDay(iso) ?? new Date();
    return { iso, day: d.getDate(), weekday, isWeekend: i >= 5 };
  });

export const formatDayMonth = (iso: string): string => {
  const d = parseIsoDay(iso);
  if (!d) return iso;
  return `${d.getDate()} de ${MONTH_NAMES_ES[d.getMonth()]?.toLowerCase()}`;
};
