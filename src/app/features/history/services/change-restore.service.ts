import { Injectable, inject } from '@angular/core';

import { WorkspaceRefreshService } from '@core/fs/workspace-refresh.service';
import type { ChangedPath } from '@core/versioning/change-summary';
import { RestoreService } from '@core/versioning/restore.service';
import { VersioningService } from '@core/versioning/versioning.service';

@Injectable()
export class ChangeRestoreService {
  private readonly restore = inject(RestoreService);
  private readonly versioning = inject(VersioningService);
  private readonly refresher = inject(WorkspaceRefreshService);

  /**
   * Puts the given things back as they were in `oid`; what the commit deleted
   * comes back from its parent. Returns false when nothing had to change.
   */
  async run(oid: string, parent: string | null, items: readonly ChangedPath[]): Promise<boolean> {
    // why: the page promises that the current version is kept.
    await this.restore.saveCurrent(
      `before-restore: snapshot antes de restaurar ${oid.slice(0, 7)}`,
    );
    const before = await this.head();
    await this.restore.restoreFiles(
      items.flatMap(({ filepath, status }) => {
        const from = status === 'deleted' ? parent : oid;
        return from ? [{ oid: from, filepath }] : [];
      }),
    );
    const changed = (await this.head()) !== before;
    if (changed) await this.refresher.refreshAll();
    return changed;
  }

  private async head(): Promise<string | null> {
    return (await this.versioning.log(1))[0]?.oid ?? null;
  }
}
