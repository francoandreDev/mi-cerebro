import type { ElementRef } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';
import { NowPlayingViewService } from '@core/music/now-playing-view.service';
import { PlayerService } from '@core/music/player.service';
import { TrackWaveformComponent } from '@features/music/components/track-waveform.component';
import { PlayerTransportContainer } from '@features/music/containers/player-transport.container';
import { TrackCoverContainer } from '@features/music/containers/track-cover.container';
import { WaveformCacheService } from '@features/music/services/waveform-cache.service';
import { formatSeconds, trackArtist, trackTitle } from '@features/music/utils/music-format';
import { MenuButtonComponent, type MenuOption } from '@shared/menu-button/menu-button.component';

const NARROW_BELOW = 720;

/** Bottom bar with what is playing, everywhere except beside the page's own player. */
@Component({
  selector: 'mc-mini-player',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MenuButtonComponent,
    PlayerTransportContainer,
    TrackCoverContainer,
    TrackWaveformComponent,
  ],
  templateUrl: './mini-player.container.html',
  styleUrl: './mini-player.container.css',
})
export class MiniPlayerContainer {
  protected readonly player = inject(PlayerService);
  private readonly view = inject(NowPlayingViewService);
  private readonly waveforms = inject(WaveformCacheService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);
  private readonly bar = viewChild<ElementRef<HTMLElement>>('bar');

  private readonly width = signal(window.innerWidth);
  protected readonly narrow = computed(() => this.width() < NARROW_BELOW);
  protected readonly track = computed(() =>
    this.view.inView() ? null : this.player.currentTrack(),
  );
  protected readonly title = computed(() => {
    const track = this.track();
    return track ? trackTitle(track) : '';
  });
  protected readonly artist = computed(() => {
    const track = this.track();
    return (track && trackArtist(track)) ?? this.t('music.album.unknownArtist');
  });
  protected readonly times = computed(
    () => `${formatSeconds(this.player.currentTime())} / ${formatSeconds(this.player.duration())}`,
  );
  protected readonly peaks = computed(() => this.waveforms.peaksFor(this.player.currentTrackId()));
  protected readonly waveformStatus = computed(() =>
    this.waveforms.statusFor(this.player.currentTrackId()),
  );
  protected readonly options = computed<readonly MenuOption[]>(() => [
    { key: 'open', label: this.t('music.openPlayer'), icon: 'music-notes' },
    { key: 'back', label: this.t('music.skipBack10') },
    { key: 'forward', label: this.t('music.skipForward10') },
    ...(this.narrow() ? this.modeOptions() : []),
    { key: 'stop', label: this.t('music.stop'), icon: 'x', separator: true },
  ]);
  private readonly modeOptions = computed<readonly MenuOption[]>(() => [
    { key: 'shuffle', label: this.t('music.shuffle'), checked: this.player.shuffle() },
    { key: 'repeat', label: this.t('music.repeat.one'), checked: this.player.repeat() === 'one' },
  ]);

  constructor() {
    // why: anything fixed to the bottom of a page offsets itself by the bar's real
    //      height, which changes with the width; 0 when there is no bar.
    effect((onCleanup) => {
      const bar = this.bar()?.nativeElement;
      const publish = (height: number): void =>
        document.documentElement.style.setProperty('--mc-mini-player-h', `${height}px`);
      if (!bar) return publish(0);
      const resize = new ResizeObserver(() => {
        this.width.set(bar.clientWidth);
        publish(bar.offsetHeight);
      });
      resize.observe(bar);
      onCleanup(() => {
        resize.disconnect();
        publish(0);
      });
    });
    // why: decoding a whole song is heavy, so a queue restored at startup waits until
    //      it actually plays.
    effect(() => {
      const id = this.player.currentTrackId();
      if (id !== null && this.track() && this.player.isPlaying()) void this.waveforms.ensure(id);
    });
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected openPlayer(): void {
    this.view.requestOpen();
    void this.router.navigate(['/music']);
  }

  protected onOption(key: string): void {
    const actions: Record<string, () => void> = {
      open: () => this.openPlayer(),
      back: () => this.player.skip(-10),
      forward: () => this.player.skip(10),
      shuffle: () => this.player.toggleShuffle(),
      repeat: () => this.player.toggleRepeat(),
      stop: () => this.player.stop(),
    };
    actions[key]?.();
  }
}
