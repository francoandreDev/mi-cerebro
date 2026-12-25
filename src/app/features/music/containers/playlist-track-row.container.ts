import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { IconComponent } from '@shared/icon/icon.component';

import type { Track } from '../models/music.types';
import { formatDuration, trackArtist, trackTitle } from '../utils/music-format';

import { TrackCoverContainer } from './track-cover.container';

/** Song row of an open playlist and of its "add songs" picker (`mode="add"`). */
@Component({
  selector: 'mc-playlist-track-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent, TrackCoverContainer],
  template: `
    @if (mode() === 'edit') {
      <button
        type="button"
        class="grip"
        [attr.aria-label]="t('music.playlist.move').replace('{name}', title())"
        [title]="t('music.playlist.moveHint')"
        (keydown.arrowUp)="onArrow($event, -1)"
        (keydown.arrowDown)="onArrow($event, 1)"
      >
        <mc-icon name="dots-six-vertical" />
      </button>
    }
    <button
      type="button"
      class="song"
      [attr.aria-label]="songLabel()"
      [attr.aria-current]="current() ? 'true' : null"
      (click)="song.emit()"
    >
      <mc-track-cover [path]="track().coverPath" />
      <span class="names">
        <span class="title mc-ellipsis">{{ title() }}</span>
        <span class="artist mc-ellipsis">{{ artist() }}</span>
      </span>
      <span class="time">{{ duration() }}</span>
    </button>
    <button
      type="button"
      class="mc-btn mc-btn--quiet"
      [attr.aria-label]="actionLabel() + ': ' + title()"
      (click)="action.emit()"
    >
      {{ actionLabel() }}
    </button>
  `,
  styleUrl: './playlist-track-row.container.css',
  host: { '[class.current]': 'current()' },
})
export class PlaylistTrackRowContainer {
  private readonly i18n = inject(I18nService);

  readonly track = input.required<Track>();
  readonly mode = input<'edit' | 'add'>('edit');
  readonly current = input(false);
  readonly playing = input(false);
  /** The song itself was clicked: play it, or add it in the picker. */
  readonly song = output<void>();
  /** The button at the end: remove, or add in the picker. */
  readonly action = output<void>();
  readonly move = output<-1 | 1>();

  protected readonly title = computed(() => trackTitle(this.track()));
  protected readonly artist = computed(
    () => trackArtist(this.track()) ?? this.t('music.album.unknownArtist'),
  );
  protected readonly duration = computed(
    () => formatDuration(this.track().durationMs) ?? this.t('music.duration.unknown'),
  );
  protected readonly actionLabel = computed(() =>
    this.t(this.mode() === 'edit' ? 'music.playlist.remove' : 'music.playlist.add'),
  );
  protected readonly songLabel = computed(() => {
    if (this.mode() === 'add') return `${this.actionLabel()}: ${this.title()}, ${this.artist()}`;
    const verb = this.t(this.current() && this.playing() ? 'music.pause' : 'music.play');
    return `${verb}: ${this.title()}, ${this.artist()}, ${this.duration()}`;
  });

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected onArrow(event: Event, delta: -1 | 1): void {
    event.preventDefault();
    this.move.emit(delta);
  }
}
