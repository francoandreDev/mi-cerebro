import { Injectable, inject, signal } from '@angular/core';

import { MusicLibraryService } from './music-library.service';

// why: the same cover shows up in the library, the open playlist, the player and the
//      bottom bar. Paths are content-addressed, so one object URL per path is enough
//      and never goes stale.
@Injectable({ providedIn: 'root' })
export class CoverUrlsService {
  private readonly library = inject(MusicLibraryService);
  private readonly urls = signal<ReadonlyMap<string, string>>(new Map());
  private readonly requested = new Set<string>();

  urlFor(path: string | null | undefined): string | null {
    return path ? (this.urls().get(path) ?? null) : null;
  }

  async load(path: string): Promise<void> {
    if (this.requested.has(path)) return;
    this.requested.add(path);
    try {
      const blob = await this.library.readCoverBlob(path);
      if (blob) {
        const url = URL.createObjectURL(blob);
        this.urls.update((map) => new Map(map).set(path, url));
        return;
      }
    } catch (cause) {
      console.warn('[cover-urls] cover load failed', path, cause);
    }
    // why: let the next mount try again instead of hiding the cover for the session.
    this.requested.delete(path);
  }
}
