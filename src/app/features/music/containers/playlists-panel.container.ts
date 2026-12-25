import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';

import { ErrorService } from '@core/errors/error.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { PlayerService } from '@core/music/player.service';
import { IconComponent } from '@shared/icon/icon.component';

import type { PlaylistSummary } from '../models/music.types';
import { PlaylistsService } from '../services/playlists.service';
import { TRACK_DRAG_MIME } from './music.dnd';

@Component({
  selector: 'mc-playlists-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <ul>
      @for (p of summaries(); track p.id) {
        <li>
          <button
            type="button"
            class="playlist"
            data-tutorial="music-playlists-row"
            [class.drag-over]="dragOverId() === p.id"
            [attr.aria-current]="activeId() === p.id ? 'true' : null"
            (click)="selected.emit(p.id)"
            (dragover)="onRowDragOver(p.id, $event)"
            (dragleave)="onRowDragLeave(p.id)"
            (drop)="onRowDrop(p.id, $event)"
          >
            <span class="name">
              <span class="mc-ellipsis">{{ p.title || t('music.untitledPlaylist') }}</span>
              @if (p.favorite) {
                <mc-icon name="star-fill" [label]="t('music.favorite')" />
              }
            </span>
            <span class="meta">{{ meta(p) }}</span>
          </button>
        </li>
      } @empty {
        <li class="empty">{{ t('music.modal.playlists.empty') }}</li>
      }
    </ul>
    <button
      type="button"
      class="mc-btn mc-btn--block"
      data-tutorial="music-playlists-create"
      (click)="create.emit()"
    >
      <mc-icon name="plus" />
      {{ t('music.newPlaylist') }}
    </button>
  `,
  styleUrl: './playlists-panel.container.css',
})
export class PlaylistsPanelContainer {
  private readonly playlists = inject(PlaylistsService);
  private readonly player = inject(PlayerService);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);

  readonly activeId = input<string | null>(null);
  readonly selected = output<string>();
  readonly create = output<void>();

  protected readonly summaries = this.playlists.summaries;
  protected readonly dragOverId = signal<string | null>(null);

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected meta(p: PlaylistSummary): string {
    const count =
      p.trackCount === 1
        ? this.t('music.album.tracksCountOne')
        : this.t('music.album.tracksCount').replace('{n}', String(p.trackCount));
    const sounding = this.player.currentSourceId() === p.id && this.player.isPlaying();
    return sounding ? `${count}, ${this.t('music.playlist.playingNow')}` : count;
  }

  protected onRowDragOver(id: string, event: DragEvent): void {
    if (!event.dataTransfer?.types.includes(TRACK_DRAG_MIME)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    this.dragOverId.set(id);
  }

  protected onRowDragLeave(id: string): void {
    if (this.dragOverId() === id) this.dragOverId.set(null);
  }

  protected async onRowDrop(id: string, event: DragEvent): Promise<void> {
    event.preventDefault();
    this.dragOverId.set(null);
    const raw = event.dataTransfer?.getData(TRACK_DRAG_MIME);
    if (!raw) return;
    try {
      const trackIds = JSON.parse(raw) as unknown;
      if (!Array.isArray(trackIds) || trackIds.length === 0) return;
      await this.playlists.addTracks(id, trackIds);
    } catch (e) {
      this.errors.report(e);
    }
  }
}
