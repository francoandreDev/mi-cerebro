import type { I18nService } from '@core/i18n/i18n.service';
import { shortDate } from '@shared/utils/short-date';

/** "5 fotos, hoy" */
export const gallerySummaryLabel = (
  gallery: { readonly imageCount: number; readonly updatedAt: string },
  i18n: I18nService,
  timezone: string,
): string => {
  const { imageCount: count, updatedAt } = gallery;
  if (count === 0) return i18n.t('images.index.coverCount.empty');
  const photos =
    count === 1
      ? i18n.t('images.index.coverCount.one')
      : i18n.t('images.index.coverCount.many', { count });
  const when = shortDate(updatedAt, 'day', new Date(), timezone).toLowerCase();
  return i18n.t('images.section.summary', { photos, when });
};
