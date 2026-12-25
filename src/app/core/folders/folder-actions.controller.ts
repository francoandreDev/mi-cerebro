import { inject } from '@angular/core';

import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import { FolderActionDialogController } from '@shared/folder-action-dialog/folder-action-dialog.controller';

import { handleCreateFolder, openFolderActionDialog } from './folder-crud';
import { FoldersService } from './folders.service';
import type { FolderKind } from './folders.types';

// Create / rename / move / delete folders of one kind from an index page. Create it
// in an injection context and bind `dialog` to mc-folder-action-dialog.
export class FolderActionsController {
  readonly dialog = new FolderActionDialogController();
  private readonly service = inject(FoldersService);
  private readonly workspace = inject(WorkspaceService);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);

  constructor(private readonly kind: FolderKind) {}

  create(parent: string): void {
    handleCreateFolder(this.kind, this.service, this.i18n, this.dialog, this.onError, parent);
  }

  manage(path: string): void {
    openFolderActionDialog(
      `${this.kind}:${path}`,
      this.service,
      this.i18n,
      this.dialog,
      this.onError,
    );
  }

  // Asks for the destination folder of one entity; empty means the root.
  moveEntity(move: (folder: string) => Promise<void>): void {
    this.dialog.openPrompt(
      {
        cancelLabel: this.i18n.t('common.cancel'),
        confirmLabel: this.i18n.t('common.confirm'),
        promptLabel: this.i18n.t('entity.move.prompt'),
      },
      async (folder) => {
        try {
          await move(folder);
        } catch (e) {
          this.onError(e);
        }
      },
      { allowEmpty: true },
    );
  }

  private readonly onError = (e: unknown): void =>
    this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
}
