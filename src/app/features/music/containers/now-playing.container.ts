import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';

import { ErrorService } from '@core/errors/error.service';
import { withReauthIfNeeded } from '@core/errors/with-reauth';
import { WorkspaceService } from '@core/fs/workspace.service';
import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { PlayerService } from '@core/music/player.service';
import { TagsService } from '@core/tags/tags.service';
import { IconComponent } from '@shared/icon/icon.component';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';
import { TagPickerComponent } from '@shared/tags/tag-picker.component';
import { EmptyStateComponent } from '@shared/ui/empty-state.component';

import { TrackWaveformComponent } from '../components/track-waveform.component';
import { MusicLibraryService } from '../services/music-library.service';
import { PlaylistsService } from '../services/playlists.service';
import { WaveformCacheService } from '../services/waveform-cache.service';
import { groupTracksByAlbum } from '../utils/album-grouping';
import { formatSeconds, trackArtist, trackTitle } from '../utils/music-format';
import { playlistOptions, NEW_PLAYLIST } from '../utils/playlist-options';

import { LyricsPanelContainer } from './lyrics-panel.container';
import { PlayerTransportContainer } from './player-transport.container';
import { ResonantSurfaceContainer } from './resonant-surface.container';

type Stage = 'surface' | 'lyrics' | 'tags';

/** The page's player: cover, waveform and the only set of controls on screen. */
@Component({
  selector: 'mc-now-playing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    EmptyStateComponent,
    IconComponent,
    LyricsPanelContainer,
    MenuButtonComponent,
    PlayerTransportContainer,
    ResonantSurfaceContainer,
    TagPickerComponent,
    TrackWaveformComponent,
  ],
  templateUrl: './now-playing.container.html',
  styleUrl: './now-playing.container.css',
  host: { '[class.is-compact]': 'compact()' },
})
export class NowPlayingContainer {
  protected readonly player = inject(PlayerService);
  private readonly playlists = inject(PlaylistsService);
  private readonly library = inject(MusicLibraryService);
  private readonly waveforms = inject(WaveformCacheService);
  private readonly workspace = inject(WorkspaceService);
  private readonly tagsService = inject(TagsService);
  private readonly errors = inject(ErrorService);
  private readonly i18n = inject(I18nService);

  readonly compact = input(false);

  protected readonly availableTags = this.tagsService.tags;
  protected readonly track = this.player.currentTrack;
  protected readonly stage = signal<Stage>('surface');
  protected readonly notice = signal('');

  protected readonly title = computed(() => {
    const track = this.track();
    return track ? trackTitle(track) : '';
  });
  protected readonly byline = computed(() => {
    const track = this.track();
    if (!track) return '';
    const parts = [trackArtist(track) ?? this.t('music.album.unknownArtist'), track.album?.trim()];
    return parts.filter(Boolean).join(', ');
  });
  protected readonly peaks = computed(() => this.waveforms.peaksFor(this.player.currentTrackId()));
  protected readonly waveformStatus = computed(() =>
    this.waveforms.statusFor(this.player.currentTrackId()),
  );
  protected readonly playlistOptions = computed(() =>
    playlistOptions(this.playlists.summaries(), (key) => this.t(key)),
  );
  protected readonly moreOptions = computed<readonly MenuOption[]>(() => [
    { key: 'back', label: this.t('music.skipBack10') },
    { key: 'forward', label: this.t('music.skipForward10') },
    { key: 'stop', label: this.t('music.stop'), icon: 'x', separator: true },
  ]);

  constructor() {
    effect(() => {
      const id = this.player.currentTrackId();
      this.stage.set('surface');
      this.notice.set('');
      if (id !== null) void this.waveforms.ensure(id);
    });
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected time(seconds: number): string {
    return formatSeconds(seconds);
  }

  protected toggleStage(stage: Stage): void {
    this.stage.update((current) => (current === stage ? 'surface' : stage));
  }

  protected onMore(key: string): void {
    if (key === 'back') this.player.skip(-10);
    else if (key === 'forward') this.player.skip(10);
    else this.player.stop();
  }

  protected async playAll(shuffled: boolean): Promise<void> {
    const ids = groupTracksByAlbum(this.library.tracks()).flatMap((g) => g.tracks.map((t) => t.id));
    const start = shuffled ? Math.floor(Math.random() * ids.length) : 0;
    await this.player.playPlaylist(ids, start, null, shuffled || undefined);
  }

  protected async addToPlaylist(key: string): Promise<void> {
    const track = this.track();
    if (!track) return;
    try {
      await this.workspace.ensureWritable();
      const id =
        key === NEW_PLAYLIST
          ? (await this.playlists.create(this.t('music.newPlaylistTitle'))).id
          : key;
      const playlist = await this.playlists.addTracks(id, [track.id]);
      const name = playlist.title || this.t('music.untitledPlaylist');
      this.notice.set(this.t('music.nowPlaying.added').replace('{name}', name));
    } catch (e) {
      this.errors.report(withReauthIfNeeded(e, () => this.workspace.reauthorize()));
    }
  }

  protected async addTag(label: string): Promise<void> {
    const track = this.track();
    if (!track) return;
    try {
      const tag = await this.tagsService.touch(label);
      if (track.tags.includes(tag.id)) return;
      await this.library.setTrackTags(track.id, [...track.tags, tag.id]);
    } catch (e) {
      this.errors.report(e);
    }
  }

  protected async removeTag(id: string): Promise<void> {
    const track = this.track();
    if (!track) return;
    try {
      const tags = track.tags.filter((t) => t !== id);
      await this.library.setTrackTags(track.id, tags);
    } catch (e) {
      this.errors.report(e);
    }
  }
}
