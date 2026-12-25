import type { TranslationKey, TranslationParams } from '@core/i18n/i18n.types';
import { shortDate } from '@shared/utils/short-date';

import { type GoalStep, type GoalSummary, goalDeadlineInstant, isGoalDormant } from './goal.types';

export type GoalTone = 'calm' | 'soon' | 'overdue' | 'completed';

type Translate = (key: TranslationKey, params?: TranslationParams) => string;

export interface GoalClock {
  readonly now: Date;
  readonly timezone: string;
  readonly dormantDays: number;
}

// Everything the sky, the cards and the panel say about a goal, in words.
export interface GoalView {
  readonly goal: GoalSummary;
  readonly title: string;
  readonly tone: GoalTone;
  readonly dormant: boolean;
  /** "Quedan 20 días", "Vence hoy", "Vencida hace 2 días"; '' without a deadline. */
  readonly left: string;
  /** "20 días": the same without the verb, for the end of a row. */
  readonly leftShort: string;
  /** "1 de 3, quedan 20 días" / "Sin pasos todavía". */
  readonly summary: string;
  readonly percent: number;
  readonly next: GoalStep | null;
}

const SOON_DAYS = 30;

export const goalView = (goal: GoalSummary, clock: GoalClock, t: Translate): GoalView => {
  const { now, timezone } = clock;
  const left =
    goal.deadline && !goal.completed ? shortDate(goal.deadline, 'left', now, timezone) : '';
  return {
    goal,
    title: goal.title || t('goals.untitledTitle'),
    tone: goalTone(goal, now),
    dormant: isGoalDormant(goal.completed, goal.lastProgressAt, clock.dormantDays, now.getTime()),
    left,
    leftShort: goal.completed ? t('goals.wall.completedBadge') : left.replace(/^Quedan? /, ''),
    summary: summaryOf(goal, left, t),
    percent: goal.completed ? 100 : goal.progress,
    next: goal.completed ? null : (goal.steps.find((s) => !s.done) ?? null),
  };
};

export const goalTone = (
  goal: Pick<GoalSummary, 'completed' | 'deadline' | 'deadlineTime'>,
  now: Date,
): GoalTone => {
  if (goal.completed) return 'completed';
  if (!goal.deadline) return 'calm';
  // why: the exact instant, not just the day — a goal due today at 9:00 is overdue at 9:01.
  const due = goalDeadlineInstant(goal.deadline, goal.deadlineTime);
  if (due === null) return 'calm';
  if (now.getTime() > due) return 'overdue';
  return due - now.getTime() <= SOON_DAYS * 86_400_000 ? 'soon' : 'calm';
};

const summaryOf = (goal: GoalSummary, left: string, t: Translate): string => {
  if (goal.completed) return t('goals.wall.completedBadge');
  if (goal.stepsTotal === 0) return t('goals.wall.noSteps');
  const steps = t('goals.wall.stepsOf', { done: goal.stepsDone, total: goal.stepsTotal });
  return left ? `${steps}, ${left.charAt(0).toLowerCase()}${left.slice(1)}` : steps;
};

// why: a plain date, because localeCompare sorts symbols like "~" before digits.
const NO_DEADLINE = '9999-12-31';

/** Pending first, then the closest deadline; without a deadline, last. */
export const byDeadline = (a: GoalSummary, b: GoalSummary): number =>
  Number(a.completed) - Number(b.completed) ||
  (a.deadline ?? NO_DEADLINE).localeCompare(b.deadline ?? NO_DEADLINE) ||
  a.position.localeCompare(b.position);
