import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { paginateCuartos } from '@shared/utils/museum-asymmetry';

import type { GalleryImage } from '../models/gallery.types';
import { MuseumScene3dComponent } from './museum-scene-3d.component';
import { RoomMinimapComponent } from './room-minimap.component';

// why: 3D only. The photo wall is the keyboard and screen-reader way into the same
//      images (§4.13), one button away in the page header.
@Component({
  selector: 'mc-museum-room',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuseumScene3dComponent, RoomMinimapComponent],
  template: `
    <mc-museum-scene-3d
      [images]="current()"
      [urls]="urls()"
      [editable]="editable()"
      (open)="open.emit($event)"
      (remove)="remove.emit($event)"
    />
    @if (cuartos().length > 1) {
      <footer>
        <button type="button" class="mc-btn" [disabled]="index() === 0" (click)="jump(index() - 1)">
          {{ t('images.museum.prevCuarto') }}
        </button>
        <mc-room-minimap
          data-tutorial="images-room-minimap"
          [cuartoSizes]="sizes()"
          [cuartoIndex]="index()"
          (jump)="jump($event)"
        />
        <button
          type="button"
          class="mc-btn"
          [disabled]="index() === cuartos().length - 1"
          (click)="jump(index() + 1)"
        >
          {{ t('images.museum.nextCuarto') }}
        </button>
      </footer>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 12px;
      min-height: 360px;
    }
    footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    mc-room-minimap {
      min-width: 0;
      max-width: 100%;
    }
  `,
})
export class MuseumRoomComponent {
  readonly images = input.required<readonly GalleryImage[]>();
  readonly urls = input.required<Record<string, string>>();
  readonly editable = input<boolean>(true);

  readonly open = output<string>();
  readonly remove = output<string>();

  private readonly i18n = inject(I18nService);

  protected readonly cuartos = computed(() => paginateCuartos(this.images()));
  protected readonly sizes = computed(() => this.cuartos().map((c) => c.length));
  // why: deleting the last photo of the last room removes that room, so the position
  //      is kept but clamped to what still exists.
  protected readonly index = linkedSignal<number, number>({
    source: () => this.cuartos().length,
    computation: (count, previous) => Math.min(previous?.value ?? 0, count - 1),
  });
  protected readonly current = computed(() => this.cuartos()[this.index()] ?? []);

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected jump(index: number): void {
    this.index.set(Math.max(0, Math.min(index, this.cuartos().length - 1)));
  }
}
