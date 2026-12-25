import type { I18nService } from '@core/i18n/i18n.service';

export const wordsLabel = (count: number, i18n: I18nService): string => {
  if (count === 0) return i18n.t('writings.shelf.wordsZero');
  if (count === 1) return i18n.t('writings.shelf.wordsOne');
  return i18n.t('writings.shelf.words', { n: count });
};
