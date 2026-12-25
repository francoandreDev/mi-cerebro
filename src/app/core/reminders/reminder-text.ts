import type { TranslationKey } from '@core/i18n/i18n.types';
import { shortDate } from '@shared/utils/short-date';

import { DEVICE_TIMEZONE } from '../dashboard/local-day';

export type Translate = (key: TranslationKey, params?: Record<string, string | number>) => string;

const MINUTE_MS = 60_000;

const span = (ms: number, t: Translate): string => {
  const minutes = Math.round(ms / MINUTE_MS);
  if (minutes < 60) return unit('minute', minutes, t);
  // why: "en 3 horas" for 2 h 50 min reads right; under-reporting by an hour does not.
  if (minutes < 24 * 60) return unit('hour', Math.round(minutes / 60), t);
  return unit('day', Math.round(minutes / (24 * 60)), t);
};

const unit = (name: 'minute' | 'hour' | 'day', n: number, t: Translate): string =>
  n === 1 ? t(`today.span.${name}.one`) : t(`today.span.${name}.many`, { n });

/** "Sonó hace 2 horas", "En 3 horas", "Suena ahora". Empty without a valid date. */
export const reminderDistance = (dueAt: string, now: Date, t: Translate): string => {
  const due = new Date(dueAt).getTime();
  if (dueAt === '' || Number.isNaN(due)) return '';
  const diff = due - now.getTime();
  if (Math.abs(diff) < MINUTE_MS) return t('today.notice.now');
  return t(diff < 0 ? 'today.notice.rang' : 'today.notice.in', { span: span(Math.abs(diff), t) });
};

/** Day and hour in the middle of a sentence: "hoy a las 13:40", "el domingo", "el 6 ene". */
export const inSentence = (at: string, now: Date, t: Translate): string => {
  const day = shortDate(at, 'day', now, DEVICE_TIMEZONE);
  const time = shortDate(at, 'when', now, DEVICE_TIMEZONE).split(', ').pop() ?? '';
  if (['Hoy', 'Mañana', 'Ayer'].includes(day)) {
    return t('today.notice.dayAndTime', { day: day.toLowerCase(), time });
  }
  return t('today.notice.onDay', { day: day.toLowerCase() });
};
