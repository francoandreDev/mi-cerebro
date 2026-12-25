import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AutosaveService } from '@core/autosave/autosave.service';
import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { EntityLockController } from '@core/locks/entity-lock.controller';
import { extractEntityId } from '@core/routing/entity-slug';
import { SettingsService } from '@core/settings/settings.service';
import { TagsService } from '@core/tags/tags.service';
import { ConfirmController } from '@shared/confirm-dialog/confirm-controller';
import { ConfirmDialogComponent } from '@shared/confirm-dialog/confirm-dialog.component';
import { ConnectionsPanelContainer } from '@shared/connections/connections-panel.container';
import { EntityFieldComponent } from '@shared/entity-editor/entity-field.component';
import { IconComponent } from '@shared/icon/icon.component';
import { LockBannerComponent } from '@shared/lock-banner/lock-banner.component';
import { collectionMenu } from '@shared/menu-button/collection-menu';
import { MenuButtonComponent } from '@shared/menu-button/menu-button.component';
import { TagChipComponent } from '@shared/tags/tag-chip.component';
import { TagPickerComponent } from '@shared/tags/tag-picker.component';
import { EditableTitleComponent } from '@shared/ui/editable-title.component';
import { orderItems } from '@shared/utils/museum-asymmetry';

import { ImageLightboxComponent } from '../components/image-lightbox.component';
import { MuseumRoomComponent } from '../components/museum-room.component';
import { PhotoWallComponent } from '../components/photo-wall.component';
import { IMAGE_KIND, type Gallery, type GalleryImage } from '../models/gallery.types';
import { GalleriesService } from '../services/galleries.service';
import { gallerySummaryLabel } from '../utils/gallery-label';
import { imagesFromDrop, imagesFromPaste, takeFiles } from '../utils/image-files';
import { GalleryUrlCache } from './gallery-url-cache';
import { registerImagesTutorial } from './images.tutorial';

type SaveStatus = 'saved' | 'saving' | 'unsaved';

@Component({
  selector: 'mc-galleries',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ConfirmDialogComponent,
    ConnectionsPanelContainer,
    EditableTitleComponent,
    EntityFieldComponent,
    IconComponent,
    ImageLightboxComponent,
    LockBannerComponent,
    MenuButtonComponent,
    MuseumRoomComponent,
    PhotoWallComponent,
    RouterLink,
    TagChipComponent,
    TagPickerComponent,
  ],
  templateUrl: './galleries.container.html',
  styleUrl: './galleries.container.css',
})
export class GalleriesContainer {
  protected readonly entityKind = IMAGE_KIND;
  readonly id = input<string | undefined>(undefined);
  /** Query param: `?vista=3d` opens the museum room. */
  readonly vista = input<string | undefined>(undefined);

  private readonly galleriesService = inject(GalleriesService);
  private readonly autosave = inject(AutosaveService);
  private readonly workspace = inject(WorkspaceService);
  private readonly tagsService = inject(TagsService);
  private readonly router = inject(Router);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);
  private readonly settings = inject(SettingsService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly tags = this.tagsService.tags;
  protected readonly active = signal<Gallery | null>(null);
  protected readonly status = signal<SaveStatus>('saved');
  private readonly urls = new GalleryUrlCache(this.galleriesService);
  protected readonly thumbUrls = this.urls.thumbs;
  protected readonly originalUrls = this.urls.originals;
  protected readonly openImageId = signal<string | null>(null);
  protected readonly lock = new EntityLockController(IMAGE_KIND, this.active);
  protected readonly confirm = new ConfirmController();

  protected readonly dataOpen = signal(false);

  protected readonly images = computed<readonly GalleryImage[]>(() => {
    const g = this.active();
    return g ? orderItems(g.images, g.order) : [];
  });
  protected readonly in3d = computed(() => this.vista() === '3d' && this.images().length > 0);
  protected readonly openImage = computed(
    () => this.images().find((i) => i.id === this.openImageId()) ?? null,
  );

  protected readonly folder = computed(
    () => this.galleriesService.summaries().find((s) => s.id === this.active()?.id)?.folder ?? '',
  );
  protected readonly galleryTags = computed(() => {
    const ids = this.active()?.tags ?? [];
    return this.tags().filter((tag) => ids.includes(tag.id));
  });
  protected readonly summaryLabel = computed(() => {
    const g = this.active();
    if (!g) return '';
    return gallerySummaryLabel(
      { imageCount: g.images.length, updatedAt: g.updatedAt },
      this.i18n,
      this.settings.timezone(),
    );
  });
  protected readonly statusLabel = computed(() => {
    if (!this.lock.editable()) return this.t('images.status.readonly');
    const status = this.status();
    return status === 'saved' ? '' : this.t(`images.status.${status}`);
  });
  protected readonly menuOptions = computed(() =>
    collectionMenu({
      t: (key, params) => this.t(key, params),
      dataOpen: this.dataOpen(),
      editable: this.lock.editable(),
      folders: this.galleriesService.folders(),
      currentFolder: this.folder(),
      deleteLabel: this.t('images.delete'),
    }),
  );

  constructor() {
    // why: registered here as well as in the index — half of its steps live on this
    //      page, and the two routes never show at the same time.
    registerImagesTutorial();
    effect(() => {
      const raw = this.id();
      const wanted = raw ? extractEntityId(raw) : undefined;
      const current = this.active();
      if (!wanted) {
        if (current) {
          this.active.set(null);
          this.urls.revokeAll();
        }
        return;
      }
      if (current?.id !== wanted) {
        void this.loadGallery(wanted);
      }
    });
    this.destroyRef.onDestroy(() => this.urls.dispose());
    const onPaste = (event: ClipboardEvent): void => this.handlePaste(event);
    document.addEventListener('paste', onPaste);
    this.destroyRef.onDestroy(() => document.removeEventListener('paste', onPaste));
  }

  // why: paste is heard on the document so nobody has to click into the page first.
  private handlePaste(event: ClipboardEvent): void {
    if (!this.active() || !this.lock.editable()) return;
    const files = imagesFromPaste(event);
    if (files.length === 0) return;
    event.preventDefault();
    void this.onAddFiles(files);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    const files = imagesFromDrop(event);
    if (files.length > 0) void this.onAddFiles(files);
  }

  protected onPicked(event: Event): void {
    const files = takeFiles(event);
    if (files.length > 0) void this.onAddFiles(files);
  }

  protected setView(vista: '3d' | null): void {
    void this.router.navigate([], { queryParams: { vista }, queryParamsHandling: 'merge' });
  }

  protected onMenu(key: string): void {
    const at = key.indexOf(':');
    const action = key.slice(0, at);
    if (action === 'data') this.dataOpen.update((open) => !open);
    else if (action === 'move') {
      void this.write((g) => this.galleriesService.moveGalleryToFolder(g.id, key.slice(at + 1)));
    } else this.onDeleteGallery();
  }

  // why: a pending title or tag edit lives only in memory until autosave runs; saving
  //      it first keeps the re-read below from bringing the old text back.
  private async write(action: (current: Gallery) => Promise<unknown>): Promise<void> {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    try {
      await this.workspace.ensureWritable();
      if (this.status() !== 'saved') await this.autosave.flush(current.id);
      await action(current);
      const next = await this.galleriesService.readGallery(current.id);
      if (this.active()?.id !== next.id) return;
      this.active.set(next);
      await this.urls.refreshThumbs(next);
    } catch (e) {
      this.errors.report(this.withReauthIfNeeded(e));
    }
  }

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  protected edit(change: Partial<Pick<Gallery, 'title' | 'tags'>>): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    const next = { ...current, ...change };
    this.active.set(next);
    this.scheduleSave(next);
  }

  protected async onAddTag(label: string): Promise<void> {
    if (!this.lock.guardWrite()) return;
    try {
      await this.workspace.ensureWritable();
      const tag = await this.tagsService.touch(label);
      const tags = this.active()?.tags ?? [];
      if (!tags.includes(tag.id)) this.edit({ tags: [...tags, tag.id] });
    } catch (e) {
      this.errors.report(this.withReauthIfNeeded(e));
    }
  }

  protected onRemoveTag(id: string): void {
    this.edit({ tags: (this.active()?.tags ?? []).filter((t) => t !== id) });
  }

  protected onDeleteGallery(): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    this.confirm.ask(
      {
        title: this.t('images.confirm.deleteGallery.title'),
        message: this.t('images.deleteConfirm').replace(
          '{title}',
          current.title || this.t('images.untitledTitle'),
        ),
        confirmLabel: this.t('images.confirm.deleteGallery.confirm'),
        cancelLabel: this.t('images.confirm.cancel'),
        tone: 'danger',
      },
      async () => {
        try {
          await this.galleriesService.deleteGalleryToTrash(current.id);
          await this.autosave.clear(current.id);
          this.active.set(null);
          this.urls.revokeAll();
          await this.router.navigate(['/images']);
        } catch (e) {
          this.errors.report(e);
        }
      },
    );
  }

  private async onAddFiles(files: readonly File[]): Promise<void> {
    await this.write(async (g) => {
      for (const file of files) await this.galleriesService.addImage(g.id, file, file.name);
    });
  }

  protected onRemoveImage(imageId: string): void {
    const current = this.active();
    if (!current || !this.lock.guardWrite()) return;
    const img = current.images.find((i) => i.id === imageId);
    if (!img) return;
    this.confirm.ask(
      {
        title: this.t('images.confirm.deleteImage.title'),
        message: this.t('images.images.deleteConfirm').replace('{name}', img.originalName),
        confirmLabel: this.t('images.confirm.deleteImage.confirm'),
        cancelLabel: this.t('images.confirm.cancel'),
        tone: 'danger',
      },
      async () => {
        if (this.openImageId() === imageId) this.openImageId.set(null);
        await this.write((g) => this.galleriesService.removeImage(g.id, imageId));
        this.urls.revokeOne(imageId);
      },
    );
  }

  protected async onOpenImage(imageId: string): Promise<void> {
    const current = this.active();
    if (!current) return;
    this.openImageId.set(imageId);
    try {
      await this.urls.loadOriginal(current.id, imageId);
    } catch (e) {
      this.errors.report(e);
    }
  }

  private async loadGallery(id: string): Promise<void> {
    try {
      const gallery = await this.galleriesService.readGallery(id);
      this.active.set(gallery);
      this.status.set('saved');
      this.urls.revokeAll();
      await this.urls.refreshThumbs(gallery);
    } catch (e) {
      this.errors.report(e);
      this.active.set(null);
    }
  }

  private scheduleSave(gallery: Gallery): void {
    this.status.set('unsaved');
    this.autosave.schedule<Gallery>(gallery.id, IMAGE_KIND, () => gallery, {
      onFlush: async (payload) => {
        this.status.set('saving');
        try {
          await this.galleriesService.saveGallery(payload);
          await this.autosave.clear(payload.id);
          this.status.set('saved');
        } catch (e) {
          this.errors.report(this.withReauthIfNeeded(e, () => this.scheduleSave(payload)));
          this.status.set('unsaved');
        }
      },
    });
  }

  private withReauthIfNeeded(error: unknown, retry?: () => void): unknown {
    return withReauthIfNeeded(error, () => this.workspace.reauthorize(), retry);
  }
}
