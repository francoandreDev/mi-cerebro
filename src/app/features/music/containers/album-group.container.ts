import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { IconComponent } from '@shared/icon/icon.component';

import type { Track } from '../models/music.types';
import type { AlbumGroup } from '../utils/album-grouping';
import { formatDuration, trackTitle } from '../utils/music-format';

import { TrackCoverContainer } from './track-cover.container';

/** One album: cover, artist and its songs. A song row plays or pauses on click. */
@Component({
  selector: 'mc-album-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, TrackCoverContainer],
  templateUrl: './album-group.container.html',
  styleUrl: './album-group.container.css',
})
export class AlbumGroupContainer {
  private readonly i18n = inject(I18nService);

  readonly group = input.required<AlbumGroup>();
  readonly expanded = input(true);
  readonly currentId = input<string | null>(null);
  readonly playing = input(false);
  readonly selectedIds = input.required<ReadonlySet<string>>();

  readonly playRow = output<string>();
  readonly remove = output<string>();
  readonly toggleSelect = output<{ id: string; range: boolean }>();
  readonly dragRow = output<{ id: string; event: DragEvent }>();

  protected readonly subtitle = computed(() => {
    const { album, artist, tracks } = this.group();
    if (album !== null) return artist ?? this.t('music.album.unknownArtist');
    return this.count(tracks.length);
  });
  protected readonly details = computed(() => {
    const { album, year, tracks } = this.group();
    return [album, year, this.count(tracks.length)].filter((part) => part !== null).join(', ');
  });

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected titleOf(track: Track): string {
    return trackTitle(track);
  }

  protected durationOf(track: Track): string {
    return formatDuration(track.durationMs) ?? this.t('music.duration.unknown');
  }

  protected rowLabel(track: Track): string {
    const pauses = track.id === this.currentId() && this.playing();
    const action = this.t(pauses ? 'music.pause' : 'music.play');
    return `${action}: ${trackTitle(track)}, ${this.durationOf(track)}`;
  }

  private count(n: number): string {
    return n === 1
      ? this.t('music.album.tracksCountOne')
      : this.t('music.album.tracksCount').replace('{n}', String(n));
  }
}
