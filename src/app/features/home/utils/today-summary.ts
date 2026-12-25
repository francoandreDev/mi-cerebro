import type { DashboardReminderItem, DashboardTaskItem } from '@core/dashboard/dashboard.types';
import { inSentence, type Translate } from '@core/reminders/reminder-text';

/** "3 tareas para hoy, una vencida. Próximo aviso a las 14:40." */
export const todaySummary = (
  tasks: readonly DashboardTaskItem[],
  next: DashboardReminderItem | undefined,
  now: Date,
  t: Translate,
): string => {
  const pending = tasks.filter((task) => !task.done).length;
  const late = tasks.filter((task) => task.overdue).length;
  const parts = [tasksSentence(pending, late, t)];
  if (next) {
    const when = inSentence(next.dueAt, now, t);
    const time = /^hoy a las (.+)$/.exec(when)?.[1];
    parts.push(
      time ? t('today.summary.next.today', { time }) : t('today.summary.next.later', { when }),
    );
  }
  return parts.join(' ');
};

const tasksSentence = (pending: number, late: number, t: Translate): string => {
  if (pending === 0) return t('today.summary.none');
  let overdue = '';
  if (late === 1) overdue = t('today.summary.overdue.one');
  if (late > 1) overdue = t('today.summary.overdue.many', { n: late });
  return pending === 1
    ? t('today.summary.one', { overdue })
    : t('today.summary.many', { n: pending, overdue });
};
