const FORMATTERS = new Map<string, Intl.DateTimeFormat>();

/** Calendar day of an instant in `timezone`, as YYYY-MM-DD. */
export const localDay = (instant: Date, timezone: string): string => {
  let fmt = FORMATTERS.get(timezone);
  if (!fmt) {
    // why: en-CA is the locale whose numeric date is already YYYY-MM-DD.
    fmt = new Intl.DateTimeFormat('en-CA', { timeZone: timezone });
    FORMATTERS.set(timezone, fmt);
  }
  return fmt.format(instant);
};

const pad = (n: number): string => n.toString().padStart(2, '0');

/** Device clock as YYYY-MM-DDTHH:mm, the shape reminders are stored in. */
export const wallClock = (d: Date): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

// why: due hours are typed against the device clock, so "hoy" next to them must be the
//      device's day even when the display timezone in settings is another one.
export const DEVICE_TIMEZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;
