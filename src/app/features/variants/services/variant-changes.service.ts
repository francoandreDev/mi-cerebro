// What differs between two variants. Read-only: walks the two trees and reads
// the files that changed, so the pages can say it in words.

import { Injectable, inject } from '@angular/core';
import * as git from 'isomorphic-git';

import { FsService } from '@core/fs/fs.service';
import { WorkspaceService } from '@core/fs/workspace.service';
import { changeKindOf, parseJson, type ChangedPath } from '@core/versioning/change-summary';
import { GitFsAdapter } from '@core/versioning/git-fs.adapter';
import { OpfsGitRootService } from '@core/versioning/opfs-git-root';
import { resolveOrNull, stripHeadsPrefix } from '@core/versioning/variants.io';
import type { Variant } from '@core/versioning/variants.types';

const DIR = '/';

@Injectable()
export class VariantChangesService {
  private readonly workspace = inject(WorkspaceService);
  private readonly fs = inject(FsService);
  private readonly opfsGitRoot = inject(OpfsGitRootService);

  /** Files that are not the same in `variant` as in `base`, without the app's own data. */
  async against(variant: Variant, base: Variant): Promise<readonly ChangedPath[]> {
    const fs = await this.adapter();
    if (!fs) return [];
    const [own, other] = await Promise.all([
      resolveOrNull(fs, variant.refs.main),
      resolveOrNull(fs, base.refs.main),
    ]);
    if (!own || !other || own === other) return [];
    const found = (await git.walk({
      fs,
      dir: DIR,
      trees: [git.TREE({ ref: other }), git.TREE({ ref: own })],
      map: async (filepath, [before, after]) => {
        if (filepath === '.') return;
        const [beforeOid, afterOid] = await Promise.all([before?.oid(), after?.oid()]);
        // why: null (not undefined) stops the walk from entering this folder.
        if (beforeOid === afterOid) return null;
        const type = (await after?.type()) ?? (await before?.type());
        if (type === 'tree') return;
        const status = !beforeOid ? 'added' : !afterOid ? 'deleted' : 'modified';
        return { filepath, status } satisfies ChangedPath;
      },
    })) as readonly ChangedPath[];
    return found.filter((c) => changeKindOf(c.filepath) !== 'internal');
  }

  /** The tip a ref points to, given `refs/heads/x` or a remote tracking name. */
  async tipOf(ref: string): Promise<string | null> {
    const fs = await this.adapter();
    return fs ? resolveOrNull(fs, ref.startsWith('refs/') ? ref : stripHeadsPrefix(ref)) : null;
  }

  async readJson(oid: string | null, filepath: string): Promise<unknown> {
    const fs = await this.adapter();
    if (!fs || !oid || !filepath.endsWith('.json')) return null;
    try {
      return parseJson((await git.readBlob({ fs, dir: DIR, oid, filepath })).blob);
    } catch {
      return null;
    }
  }

  private async adapter(): Promise<GitFsAdapter | null> {
    const root = this.workspace.root();
    if (!root) return null;
    return new GitFsAdapter(root, this.fs, await this.opfsGitRoot.getGitDir());
  }
}
