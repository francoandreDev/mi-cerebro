import type { EntityKind } from '@core/search/search.types';
import type { TranslationKey } from '@core/i18n/i18n.types';
import type { IconName } from '@shared/icon/icons.data';

export type NavKey =
  | 'today'
  | 'calendar'
  | 'reminders'
  | 'notes'
  | 'tasks'
  | 'goals'
  | 'lists'
  | 'writings'
  | 'books'
  | 'images'
  | 'files'
  | 'music'
  | 'tags'
  | 'backup'
  | 'settings';

export interface NavItem {
  readonly key: NavKey;
  readonly route: string;
  readonly icon: IconName;
  readonly label: TranslationKey;
}

export const NAV_GROUPS: readonly (readonly NavItem[])[] = [
  [
    { key: 'today', route: '/', icon: 'today', label: 'shell.nav.today' },
    { key: 'calendar', route: '/calendar', icon: 'calendar-dots', label: 'calendar.title' },
    { key: 'reminders', route: '/reminders', icon: 'bell', label: 'reminders.title' },
  ],
  [
    { key: 'notes', route: '/notes', icon: 'note', label: 'tree.type.notes' },
    { key: 'tasks', route: '/tasks', icon: 'check-square', label: 'tree.type.tasks' },
    { key: 'goals', route: '/goals', icon: 'target', label: 'tree.type.goals' },
    { key: 'lists', route: '/lists', icon: 'list-bullets', label: 'tree.type.lists' },
    { key: 'writings', route: '/writings', icon: 'pen-nib', label: 'tree.type.writings' },
    { key: 'books', route: '/books', icon: 'books', label: 'tree.type.books' },
    { key: 'images', route: '/images', icon: 'image', label: 'tree.type.images' },
    { key: 'files', route: '/files', icon: 'paperclip', label: 'tree.type.files' },
  ],
  [
    { key: 'music', route: '/music', icon: 'music-notes', label: 'music.title' },
    { key: 'tags', route: '/tags', icon: 'tag', label: 'tags.page.title' },
  ],
];

export const NAV_BACKUP: NavItem = {
  key: 'backup',
  route: '/history',
  icon: 'clock-counter-clockwise',
  label: 'shell.nav.backup',
};

export const NAV_SETTINGS: NavItem = {
  key: 'settings',
  route: '/settings',
  icon: 'gear',
  label: 'settings.title',
};

const BACKUP_SEGMENTS: ReadonlySet<string> = new Set(['history', 'variants', 'sync', 'trash']);

const KEY_BY_SEGMENT: ReadonlyMap<string, NavKey> = new Map(
  [...NAV_GROUPS.flat(), NAV_SETTINGS].map((item) => [item.route.slice(1), item.key]),
);

/** Section a URL belongs to; null for routes that have no entry in the navigation. */
export const navKeyForUrl = (url: string): NavKey | null => {
  const segment = url.split(/[?#]/)[0]?.split('/')[1] ?? '';
  return BACKUP_SEGMENTS.has(segment) ? 'backup' : (KEY_BY_SEGMENT.get(segment) ?? null);
};

export interface CreateOption {
  readonly kind: EntityKind;
  readonly icon: IconName;
  readonly label: TranslationKey;
}

export const CREATE_OPTIONS: readonly CreateOption[] = [
  { kind: 'note', icon: 'note', label: 'notes.new' },
  { kind: 'task', icon: 'check-square', label: 'tasks.new' },
  { kind: 'reminder', icon: 'bell', label: 'reminders.new' },
  { kind: 'goal', icon: 'target', label: 'goals.new' },
  { kind: 'list', icon: 'list-bullets', label: 'lists.new' },
  { kind: 'writing', icon: 'pen-nib', label: 'writings.new' },
  { kind: 'book', icon: 'books', label: 'books.new' },
  { kind: 'image', icon: 'image', label: 'images.new' },
  { kind: 'file', icon: 'paperclip', label: 'files.new' },
];
