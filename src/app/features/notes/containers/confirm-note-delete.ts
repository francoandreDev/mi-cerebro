import type { I18nService } from '@core/i18n/i18n.service';
import type { ConfirmController } from '@shared/confirm-dialog/confirm-controller';

export function confirmNoteDelete(
  confirm: ConfirmController,
  i18n: I18nService,
  title: string,
  run: () => Promise<void>,
): void {
  confirm.ask(
    {
      title: i18n.t('notes.confirm.delete.title'),
      message: i18n
        .t('notes.deleteConfirm')
        .replace('{title}', title || i18n.t('notes.untitledTitle')),
      confirmLabel: i18n.t('notes.confirm.delete.confirm'),
      cancelLabel: i18n.t('notes.confirm.cancel'),
      tone: 'danger',
    },
    run,
  );
}
