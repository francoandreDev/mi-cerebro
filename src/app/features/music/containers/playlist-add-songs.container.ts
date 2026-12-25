import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { TextFieldComponent } from '@shared/ui/text-field.component';

import type { Playlist } from '../models/music.types';
import { MusicLibraryService } from '../services/music-library.service';
import { matchesTrack } from '../utils/music-format';

import { PlaylistTrackRowContainer } from './playlist-track-row.container';

/** Songs of the library that are not in the playlist yet, with their own search. */
@Component({
  selector: 'mc-playlist-add-songs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PlaylistTrackRowContainer, TextFieldComponent],
  template: `
    @if (available().length > 0) {
      <mc-text-field [placeholder]="t('music.playlist.searchToAdd')" [(value)]="query" />
    }
    @for (track of results(); track track.id) {
      <mc-playlist-track-row
        mode="add"
        [track]="track"
        (song)="add.emit(track.id)"
        (action)="add.emit(track.id)"
      />
    } @empty {
      <p>{{ t(available().length === 0 ? 'music.allTracksAdded' : 'music.noTracksMatch') }}</p>
    }
  `,
  styles: `
    :host {
      display: block;
    }
    p {
      margin: 12px 0;
      color: var(--mc-fg-muted);
      font-size: 14px;
    }
  `,
})
export class PlaylistAddSongsContainer {
  private readonly library = inject(MusicLibraryService);
  private readonly i18n = inject(I18nService);

  readonly playlist = input.required<Playlist>();
  readonly add = output<string>();

  protected readonly query = signal('');
  protected readonly available = computed(() => {
    const used = new Set(this.playlist().trackIds);
    return this.library.tracks().filter((t) => !used.has(t.id));
  });
  protected readonly results = computed(() =>
    this.available().filter((t) => matchesTrack(t, this.query())),
  );

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }
}
