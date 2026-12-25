import type { TranslationKey } from '@core/i18n/i18n.types';
import type { TaggedItem, TaggedItemKind } from '@core/tags/tagged-item.types';
import type { ShortDateMode } from '@shared/utils/short-date';

export interface TagItemRow {
  readonly kind: TaggedItemKind;
  readonly id: string;
  readonly title: string;
  readonly detail: string;
  readonly when: string;
  readonly overdue: boolean;
  /** Only tasks carry a state; null everywhere else. */
  readonly done: boolean | null;
}

export interface TagItemGroup {
  readonly kind: TaggedItemKind;
  readonly rows: readonly TagItemRow[];
}

export interface TagRowContext {
  readonly t: (key: TranslationKey, params?: Record<string, string | number>) => string;
  readonly date: (value: string, mode: ShortDateMode) => string;
  /** Local calendar day, YYYY-MM-DD. */
  readonly today: string;
}

type SummaryOf<K extends TaggedItemKind> = Extract<TaggedItem, { kind: K }>['summary'];
type Extra = Partial<Pick<TagItemRow, 'detail' | 'when' | 'overdue' | 'done'>>;
type Describe<K extends TaggedItemKind> = (summary: SummaryOf<K>, ctx: TagRowContext) => Extra;

const counted = (ctx: TagRowContext, noun: string, count: number): string =>
  ctx.t(`tags.kind.${noun}.${count === 1 ? 'one' : 'many'}` as TranslationKey, { count });

const edited = (ctx: TagRowContext, iso: string): string => ctx.date(iso, 'day').toLowerCase();

const describeTask: Describe<'task'> = (task, ctx) => {
  if (task.done) return { done: true };
  const dates = [...task.dueDates].sort();
  const next = dates.find((d) => d >= ctx.today);
  if (next) return { done: false, when: ctx.date(next, 'day') };
  if (dates.length === 0) return { done: false };
  return { done: false, overdue: true, when: ctx.t('tags.group.overdue') };
};

const DESCRIBE: { readonly [K in TaggedItemKind]: Describe<K> } = {
  note: (s, ctx) => ({ detail: s.preview, when: edited(ctx, s.updatedAt) }),
  task: describeTask,
  goal: (s, ctx) => ({
    detail:
      s.stepsTotal > 0 ? ctx.t('tags.group.steps', { done: s.stepsDone, total: s.stepsTotal }) : '',
    when: s.deadline && !s.completed ? ctx.date(s.deadline, 'left') : '',
    overdue: !s.completed && s.deadline !== null && s.deadline < ctx.today,
  }),
  list: (s, ctx) => ({ detail: s.previewItems.join(', '), when: edited(ctx, s.updatedAt) }),
  writing: (s, ctx) => ({
    detail: s.preview || counted(ctx, 'words', s.wordCount),
    when: edited(ctx, s.updatedAt),
  }),
  book: (s, ctx) => ({
    detail: s.subtitle || counted(ctx, 'chapters', s.chapterCount),
    when: edited(ctx, s.updatedAt),
  }),
  image: (s, ctx) => ({
    detail:
      s.imageCount === 1
        ? ctx.t('images.index.coverCount.one')
        : ctx.t('images.index.coverCount.many', { count: s.imageCount }),
    when: edited(ctx, s.updatedAt),
  }),
  file: (s, ctx) => ({
    detail:
      s.itemCount === 1
        ? ctx.t('files.collection.count.one')
        : ctx.t('files.collection.count.many', { count: s.itemCount }),
    when: edited(ctx, s.updatedAt),
  }),
  track: (s) => ({ detail: s.artist?.trim() ?? '' }),
  playlist: (s, ctx) => ({
    detail: counted(ctx, 'track', s.trackCount),
    when: edited(ctx, s.updatedAt),
  }),
  reminder: (s, ctx) => ({ detail: s.note, when: s.done ? '' : ctx.date(s.dueAt, 'when') }),
};

const toRow = <K extends TaggedItemKind>(
  kind: K,
  summary: SummaryOf<K>,
  ctx: TagRowContext,
): TagItemRow => ({
  kind,
  id: summary.id,
  title: summary.title ?? '',
  detail: '',
  when: '',
  overdue: false,
  done: null,
  ...DESCRIBE[kind](summary, ctx),
});

// why: what still needs doing goes first; Array.sort is stable, so inside each
//      block the user's own order survives.
const urgency = (row: TagItemRow): number => (row.done ? 2 : row.overdue ? 0 : 1);

export const groupTagItems = (
  items: readonly TaggedItem[],
  ctx: TagRowContext,
): readonly TagItemGroup[] => {
  const byKind = new Map<TaggedItemKind, TagItemRow[]>();
  for (const item of items) {
    const rows = byKind.get(item.kind) ?? [];
    rows.push(toRow(item.kind, item.summary as SummaryOf<typeof item.kind>, ctx));
    byKind.set(item.kind, rows);
  }
  return [...byKind].map(([kind, rows]) => ({
    kind,
    rows: kind === 'task' ? rows.sort((a, b) => urgency(a) - urgency(b)) : rows,
  }));
};

/** "3 notas y 4 tareas". */
export const summarizeGroups = (groups: readonly TagItemGroup[], ctx: TagRowContext): string => {
  const parts = groups.map((g) => counted(ctx, g.kind, g.rows.length));
  const last = parts.pop() ?? '';
  return parts.length === 0 ? last : ctx.t('tags.group.join', { list: parts.join(', '), last });
};
