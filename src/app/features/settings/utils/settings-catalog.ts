import type { TranslationKey } from '@core/i18n/i18n.types';

export type SettingsGroupId = 'appearance' | 'alerts' | 'backup' | 'workspace';

export type SettingId =
  | 'theme'
  | 'lead'
  | 'doves'
  | 'goalsDormant'
  | 'autocommit'
  | 'github'
  | 'export'
  | 'variantsDormant'
  | 'compaction'
  | 'compactWithRemote'
  | 'timezone'
  | 'reindex'
  | 'authorBio';

export interface SettingEntry {
  readonly id: SettingId;
  readonly group: SettingsGroupId;
  readonly title: TranslationKey;
  readonly hint: TranslationKey;
  /** Other words people may type for it, including the names the setting had before. */
  readonly words: TranslationKey;
}

export interface SettingsGroup {
  readonly id: SettingsGroupId;
  readonly label: TranslationKey;
}

export const SETTINGS_GROUPS: readonly SettingsGroup[] = [
  { id: 'appearance', label: 'backup.settings.group.appearance' },
  { id: 'alerts', label: 'backup.settings.group.alerts' },
  { id: 'backup', label: 'backup.settings.group.backup' },
  { id: 'workspace', label: 'backup.settings.group.workspace' },
];

const entry = (group: SettingsGroupId, id: SettingId): SettingEntry => ({
  id,
  group,
  title: `backup.settings.${id}`,
  hint: `backup.settings.${id}.hint`,
  words: `backup.settings.${id}.words`,
});

export const SETTINGS_CATALOG: readonly SettingEntry[] = [
  entry('appearance', 'theme'),
  entry('alerts', 'lead'),
  entry('alerts', 'doves'),
  entry('alerts', 'goalsDormant'),
  entry('backup', 'autocommit'),
  entry('backup', 'github'),
  entry('backup', 'export'),
  entry('backup', 'variantsDormant'),
  entry('backup', 'compaction'),
  entry('backup', 'compactWithRemote'),
  entry('workspace', 'timezone'),
  entry('workspace', 'reindex'),
  entry('workspace', 'authorBio'),
];

const fold = (text: string): string =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');

/** Settings that contain every typed word; all of them when nothing was typed. */
export function matchSettings(
  query: string,
  t: (key: TranslationKey) => string,
): ReadonlySet<SettingId> {
  const words = fold(query).split(/\s+/).filter(Boolean);
  const groupLabel = new Map(SETTINGS_GROUPS.map((g) => [g.id, g.label]));
  return new Set(
    SETTINGS_CATALOG.filter((s) => {
      const label = groupLabel.get(s.group);
      const text = fold(
        [s.title, s.hint, s.words].map(t).join(' ') + (label ? ` ${t(label)}` : ''),
      );
      return words.every((w) => text.includes(w));
    }).map((s) => s.id),
  );
}
