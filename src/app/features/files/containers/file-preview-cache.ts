import { signal, untracked } from '@angular/core';

import type { FileCollection } from '../models/file-collection.types';
import type { FilesService } from '../services/files.service';

const isPreviewable = (mime: string): boolean =>
  mime.startsWith('image/') || mime === 'application/pdf';

// Object URLs of the open collection's images and PDFs.
export class FilePreviewCache {
  readonly urls = signal<Record<string, string>>({});
  private generation = 0;

  constructor(private readonly files: FilesService) {}

  async refresh(collection: FileCollection): Promise<void> {
    const generation = ++this.generation;
    const known = untracked(() => this.urls());
    const loaded: Record<string, string> = {};
    for (const item of collection.items) {
      if (known[item.id] || !isPreviewable(item.mime)) continue;
      try {
        const blob = await this.files.readBlob(collection.id, item.id);
        loaded[item.id] = URL.createObjectURL(blob);
      } catch (cause) {
        console.warn('[files] preview load failed', item.id, cause);
      }
    }
    // why: another collection was opened (or the page left) while these were read.
    if (generation !== this.generation) {
      for (const url of Object.values(loaded)) URL.revokeObjectURL(url);
      return;
    }
    const alive = new Set(collection.items.map((i) => i.id));
    const next = { ...loaded };
    for (const [id, url] of Object.entries(known)) {
      if (alive.has(id)) next[id] = url;
      else URL.revokeObjectURL(url);
    }
    this.urls.set(next);
  }

  clear(): void {
    this.generation++;
    const urls = Object.values(untracked(() => this.urls()));
    if (urls.length === 0) return;
    for (const url of urls) URL.revokeObjectURL(url);
    this.urls.set({});
  }
}
