import { signal, untracked } from '@angular/core';

import type { Gallery, GalleryImage } from '../models/gallery.types';
import type { GalleriesService } from '../services/galleries.service';

export class GalleryUrlCache {
  readonly thumbs = signal<Record<string, string>>({});
  readonly originals = signal<Record<string, string>>({});

  private disposed = false;

  constructor(private readonly svc: GalleriesService) {}

  dispose(): void {
    this.disposed = true;
    this.revokeAll();
  }

  /** `images` limits which photos get a thumbnail; the rest are released. */
  async refreshThumbs(
    gallery: Gallery,
    images: readonly GalleryImage[] = gallery.images,
  ): Promise<void> {
    const next: Record<string, string> = { ...this.thumbs() };
    const orphans = new Set(Object.keys(next));
    for (const img of images) {
      orphans.delete(img.id);
      if (next[img.id]) continue;
      try {
        const thumb = await this.svc.readThumbBlob(gallery.id, img.id);
        const blob = thumb ?? (await this.svc.readOriginalBlob(gallery.id, img.id));
        next[img.id] = URL.createObjectURL(blob);
      } catch (cause) {
        console.warn('[images] thumb load failed', img.id, cause);
      }
    }
    for (const id of orphans) {
      URL.revokeObjectURL(next[id]!);
      delete next[id];
    }
    this.thumbs.set(next);
    // why: the page may have been left while the files were still being read.
    if (this.disposed) this.revokeAll();
  }

  async loadOriginal(galleryId: string, imageId: string): Promise<void> {
    if (this.originals()[imageId]) return;
    const blob = await this.svc.readOriginalBlob(galleryId, imageId);
    const url = URL.createObjectURL(blob);
    this.originals.update((map) => ({ ...map, [imageId]: url }));
    if (this.disposed) this.revokeAll();
  }

  revokeOne(imageId: string): void {
    const t = this.thumbs();
    if (t[imageId]) {
      URL.revokeObjectURL(t[imageId]);
      const { [imageId]: _t, ...rest } = t;
      void _t;
      this.thumbs.set(rest);
    }
    const o = this.originals();
    if (o[imageId]) {
      URL.revokeObjectURL(o[imageId]);
      const { [imageId]: _o, ...rest } = o;
      void _o;
      this.originals.set(rest);
    }
  }

  revokeAll(): void {
    // why: called from inside effects — reading thumbs()/originals() would
    //      register them as tracked deps, and the subsequent .set({}) would
    //      create new object refs that re-trigger the effect.
    const thumbs = untracked(() => this.thumbs());
    const originals = untracked(() => this.originals());
    for (const url of Object.values(thumbs)) URL.revokeObjectURL(url);
    for (const url of Object.values(originals)) URL.revokeObjectURL(url);
    if (Object.keys(thumbs).length > 0) this.thumbs.set({});
    if (Object.keys(originals).length > 0) this.originals.set({});
  }
}
