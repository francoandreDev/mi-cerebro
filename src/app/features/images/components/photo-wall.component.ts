import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { IconComponent } from '@shared/icon/icon.component';

import type { GalleryImage } from '../models/gallery.types';

interface Tile {
  readonly image: GalleryImage;
  readonly url: string;
  readonly grow: number;
  readonly basis: number;
}

const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

// Photos in rows of one height; wide photos take more of the row than tall ones.
@Component({
  selector: 'mc-photo-wall',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    @for (tile of tiles(); track tile.image.id) {
      <div class="tile" [style.flex-grow]="tile.grow" [style.flex-basis.px]="tile.basis">
        <button
          type="button"
          class="photo"
          data-tutorial="images-frame-open"
          [attr.aria-label]="t('images.section.photo', { name: tile.image.originalName })"
          (click)="open.emit(tile.image.id)"
        >
          @if (tile.url) {
            <img [src]="tile.url" alt="" />
          }
        </button>
        @if (removable()) {
          <button
            type="button"
            class="remove"
            data-tutorial="images-frame-delete"
            [attr.aria-label]="t('images.removeNamed', { name: tile.image.originalName })"
            [title]="t('images.images.delete')"
            (click)="remove.emit(tile.image.id)"
          >
            <mc-icon name="trash" />
          </button>
        }
      </div>
    }
  `,
  styleUrl: './photo-wall.component.css',
})
export class PhotoWallComponent {
  readonly images = input.required<readonly GalleryImage[]>();
  readonly urls = input.required<Readonly<Record<string, string>>>();
  readonly removable = input(false);
  readonly open = output<string>();
  readonly remove = output<string>();

  private readonly i18n = inject(I18nService);

  protected readonly tiles = computed<readonly Tile[]>(() =>
    this.images().map((image) => {
      // why: images saved before their size was read carry 0×0.
      const ratio = image.width > 0 && image.height > 0 ? image.width / image.height : 1.4;
      return {
        image,
        url: this.urls()[image.id] ?? '',
        grow: clamp(ratio * 1.08, 1, 2),
        basis: clamp(ratio * 137, 130, 260),
      };
    }),
  );

  protected t(key: TranslationKey, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }
}
