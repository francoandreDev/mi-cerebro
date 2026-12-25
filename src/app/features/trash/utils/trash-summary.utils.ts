import type { TranslationKey } from '@core/i18n/i18n.types';
import type { TrashKind, TrashPreview } from '@core/trash/trash.types';

type Translate = (key: TranslationKey, params?: Record<string, string | number>) => string;

/** Fact keys that hold a count, with the words that go after the number. */
const COUNT_WORDS: Readonly<Record<string, readonly [TranslationKey, TranslationKey]>> = {
  'trash.preview.chapters': ['backup.trash.chapters.one', 'backup.trash.chapters.many'],
  'trash.preview.images': ['backup.trash.images.one', 'backup.trash.images.many'],
  'trash.preview.files': ['backup.trash.files.one', 'backup.trash.files.many'],
  'trash.preview.tracks': ['backup.trash.tracks.one', 'backup.trash.tracks.many'],
};

/** One line that tells what the deleted item was: "Tarea pendiente", "Libro, 3 capítulos". */
export function trashSummary(kind: TrashKind, preview: TrashPreview | null, t: Translate): string {
  const label = t(`trash.kind.${kind}` as TranslationKey);
  if (!preview) return label;
  for (const fact of preview.facts) {
    const words = COUNT_WORDS[fact.labelKey];
    if (words) {
      const n = Number(fact.value) || 0;
      return `${label}, ${t(n === 1 ? words[0] : words[1], { n })}`;
    }
    if (fact.labelKey === 'trash.preview.status') {
      return `${label} ${t(fact.value as TranslationKey).toLowerCase()}`;
    }
    if (fact.labelKey === 'trash.preview.artist') return `${label}, ${fact.value}`;
  }
  if (preview.excerpt) return `${label}: ${preview.excerpt}`;
  return kind === 'note' || kind === 'writing' ? t('backup.trash.noContent', { label }) : label;
}
