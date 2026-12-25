import type { ElementRef } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { AppError } from '@core/errors/app-error';
import { ERROR_CODES } from '@core/errors/error.codes';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { LockService } from '@core/locks/lock.service';
import { entitySlugSegment } from '@core/routing/entity-slug';
import { SettingsService } from '@core/settings/settings.service';
import { orderItems } from '@shared/utils/museum-asymmetry';

import { ImageLightboxComponent } from '../components/image-lightbox.component';
import { PhotoWallComponent } from '../components/photo-wall.component';
import { IMAGE_KIND, type Gallery, type GallerySummary } from '../models/gallery.types';
import { GalleriesService } from '../services/galleries.service';
import { gallerySummaryLabel } from '../utils/gallery-label';
import { takeFiles } from '../utils/image-files';
import { GalleryUrlCache } from './gallery-url-cache';

const PREVIEW_LIMIT = 12;

// One gallery of the index: its name, its actions and its first photos.
@Component({
  selector: 'mc-gallery-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ImageLightboxComponent, PhotoWallComponent],
  templateUrl: './gallery-section.container.html',
  styleUrl: './gallery-section.container.css',
})
export class GallerySectionContainer {
  readonly summary = input.required<GallerySummary>();

  private readonly galleries = inject(GalleriesService);
  private readonly workspace = inject(WorkspaceService);
  private readonly locks = inject(LockService);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);
  private readonly settings = inject(SettingsService);
  private readonly urls = new GalleryUrlCache(this.galleries);
  private readonly root = viewChild.required<ElementRef<HTMLElement>>('root');

  private readonly visible = signal(false);
  protected readonly gallery = signal<Gallery | null>(null);
  protected readonly adding = signal(false);
  protected readonly openId = signal<string | null>(null);
  protected readonly thumbs = this.urls.thumbs;
  protected readonly originals = this.urls.originals;

  protected readonly title = computed(() => this.summary().title || this.t('images.untitledTitle'));
  protected readonly label = computed(() =>
    gallerySummaryLabel(this.summary(), this.i18n, this.settings.timezone()),
  );
  protected readonly link = computed(() => [
    '/images',
    entitySlugSegment(this.summary().title, this.summary().id, 'galeria'),
  ]);
  protected readonly photos = computed(() => {
    const g = this.gallery();
    return g ? orderItems(g.images, g.order).slice(0, PREVIEW_LIMIT) : [];
  });
  protected readonly hasMore = computed(() => this.summary().imageCount > PREVIEW_LIMIT);
  protected readonly openPhoto = computed(
    () => this.photos().find((p) => p.id === this.openId()) ?? null,
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    // why: a workspace can hold dozens of galleries; photos are read from disk only
    //      when their section is about to come into view.
    afterNextRender(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          this.visible.set(true);
          observer.disconnect();
        },
        { rootMargin: '400px' },
      );
      observer.observe(this.root().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
    effect(() => {
      const { id, imageCount } = this.summary();
      if (this.visible() && imageCount > 0) void this.load(id);
    });
    destroyRef.onDestroy(() => this.urls.dispose());
  }

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected async onOpen(imageId: string): Promise<void> {
    this.openId.set(imageId);
    try {
      await this.urls.loadOriginal(this.summary().id, imageId);
    } catch (e) {
      this.openId.set(null);
      this.errors.report(e);
    }
  }

  protected async onPicked(event: Event): Promise<void> {
    const files = takeFiles(event);
    if (files.length === 0) return;
    const { id } = this.summary();
    this.adding.set(true);
    try {
      await this.workspace.ensureWritable();
      // why: the gallery may be open in another tab, whose next save would drop
      //      these photos; the lock tells us before writing.
      const { granted } = await this.locks.acquire(IMAGE_KIND, id);
      if (!granted) throw new AppError(ERROR_CODES.AUT_005, { severity: 'warning' });
      for (const file of files) await this.galleries.addImage(id, file, file.name);
    } catch (e) {
      this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
    } finally {
      this.locks.release(IMAGE_KIND, id);
      this.adding.set(false);
    }
  }

  private async load(id: string): Promise<void> {
    try {
      const gallery = await this.galleries.readGallery(id);
      this.gallery.set(gallery);
      await this.urls.refreshThumbs(gallery, this.photos());
    } catch (e) {
      this.errors.report(e);
    }
  }
}
