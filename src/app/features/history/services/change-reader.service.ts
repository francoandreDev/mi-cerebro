// Reads commits for the simple list: a light digest per row and, for the one
// that is open, the before / now of each thing it touched.

import { Injectable, inject, signal } from '@angular/core';

import { ErrorService } from '@core/errors/error.service';
import { I18nService } from '@core/i18n/i18n.service';
import { SettingsService } from '@core/settings/settings.service';
import { TagsService } from '@core/tags/tags.service';
import {
  changeKindOf,
  changeTitle,
  meaningfulChanges,
  sortByKind,
  type ChangeKind,
  type ChangedPath,
} from '@core/versioning/change-summary';
import { readablePairs, type ChangePair } from '@core/versioning/readable-diff';
import { shortDate } from '@shared/utils/short-date';

import { isSideBranch, mainChange, restorableFiles, type ChangeDigest } from '../utils/change-row';
import { HistoryDiffService } from './diff.service';

export interface ChangeItem extends ChangedPath {
  readonly kind: ChangeKind;
  readonly title: string;
  readonly pairs: readonly ChangePair[];
}

export interface ChangeDetail {
  readonly oid: string;
  readonly parent: string | null;
  readonly items: readonly ChangeItem[];
  readonly total: number;
  /** Every file to write when the whole version is restored; empty when it cannot be. */
  readonly restorable: readonly ChangedPath[];
}

const BATCH = 6;

@Injectable()
export class ChangeReaderService {
  private readonly diff = inject(HistoryDiffService);
  private readonly tags = inject(TagsService);
  private readonly settings = inject(SettingsService);
  private readonly i18n = inject(I18nService);
  private readonly errors = inject(ErrorService);

  private readonly digestsSignal = signal<ReadonlyMap<string, ChangeDigest>>(new Map());
  readonly digests = this.digestsSignal.asReadonly();
  private run = 0;

  /** Fills the digests in order, a few at a time so the page stays responsive. */
  async readAll(oids: readonly string[]): Promise<void> {
    const run = ++this.run;
    const known = this.digestsSignal();
    let batch = new Map<string, ChangeDigest>();
    const flush = (): void => {
      if (batch.size === 0) return;
      const add = batch;
      batch = new Map();
      this.digestsSignal.update((m) => new Map([...m, ...add]));
    };
    for (const oid of oids) {
      if (this.run !== run) return;
      if (known.has(oid)) continue;
      try {
        batch.set(oid, await this.readDigest(oid));
      } catch {
        // why: a commit that cannot be read keeps the words of its message.
        continue;
      }
      if (batch.size >= BATCH) {
        flush();
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
      }
    }
    if (this.run === run) flush();
  }

  stop(): void {
    this.run++;
  }

  async detail(oid: string, limit: number): Promise<ChangeDetail | null> {
    try {
      const { parent, changes } = await this.diff.changesOf(oid);
      const all = sortByKind(meaningfulChanges(changes));
      const content = all.filter((c) => changeKindOf(c.filepath) !== 'internal');
      const shown = content.length > 0 ? content : all;
      const items: ChangeItem[] = [];
      for (const change of shown.slice(0, limit)) {
        items.push(await this.readItem(oid, parent, change));
      }
      return { oid, parent, items, total: shown.length, restorable: restorableFiles(changes) };
    } catch (e) {
      this.errors.report(e);
      return null;
    }
  }

  private async readItem(
    oid: string,
    parent: string | null,
    change: ChangedPath,
  ): Promise<ChangeItem> {
    const { filepath, status } = change;
    const [before, after] = await Promise.all([
      status === 'added' ? null : this.diff.readJsonAt(parent, filepath),
      status === 'deleted' ? null : this.diff.readJsonAt(oid, filepath),
    ]);
    const t = this.i18n.t.bind(this.i18n);
    return {
      filepath,
      status,
      kind: changeKindOf(filepath),
      title: changeTitle(filepath, after ?? before, t),
      pairs: readablePairs(filepath, before, after, {
        t,
        tagName: (id) => this.tags.byId(id)?.label ?? null,
        date: (v) => shortDate(v, 'when', new Date(), this.settings.timezone()),
      }),
    };
  }

  private async readDigest(oid: string): Promise<ChangeDigest> {
    const { parent, changes } = await this.diff.changesOf(oid);
    const main = mainChange(changes);
    if (!main) return { parent, changes, title: '' };
    if (isSideBranch(changes)) return { parent, changes, title: '' };
    const at = main.status === 'deleted' ? parent : oid;
    // why: a chapter is easier to place by its book than by its own name.
    const path = main.filepath.replace(/\/chapters\/[^/]+$/, '/_book.json');
    const raw = await this.diff.readJsonAt(at, path);
    return { parent, changes, title: changeTitle(path, raw, this.i18n.t.bind(this.i18n)) };
  }
}
