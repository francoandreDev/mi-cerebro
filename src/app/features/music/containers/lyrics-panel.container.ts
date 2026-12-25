import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';

import { I18nService } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/i18n.types';

import type { Track } from '../models/music.types';
import { LyricsLookupService, type LyricsSearch } from '../services/lyrics-lookup.service';

/** Lyrics from the file or, when it has none, an explicit online search. */
@Component({
  selector: 'mc-lyrics-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './lyrics-panel.container.html',
  styleUrl: './lyrics-panel.container.css',
})
export class LyricsPanelContainer {
  private readonly lookup = inject(LyricsLookupService);
  private readonly i18n = inject(I18nService);

  readonly track = input.required<Track>();
  private readonly trackId = computed(() => this.track().id);
  protected readonly embedded = computed(() => this.track().lyrics?.trim() || null);

  // why: fallback search is opt-in and per-track, never fetched automatically.
  protected readonly artist = signal('');
  protected readonly title = signal('');
  protected readonly status = signal<'idle' | 'loading' | LyricsSearch['status']>('idle');
  protected readonly lyrics = signal<string | null>(null);

  constructor() {
    effect(() => {
      this.trackId();
      untracked(() => this.reset());
    });
  }

  protected t(key: TranslationKey): string {
    return this.i18n.t(key);
  }

  protected valueOf(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  protected async search(event: Event): Promise<void> {
    event.preventDefault();
    const id = this.trackId();
    const artist = this.artist().trim();
    const title = this.title().trim();
    if (!artist || !title || this.status() === 'loading') return;
    this.status.set('loading');
    this.lyrics.set(null);
    let result: LyricsSearch;
    try {
      const lyrics = await this.lookup.lookup(artist, title);
      result = { artist, title, lyrics, status: lyrics ? 'found' : 'notFound' };
    } catch (cause) {
      console.warn('[lyrics-panel] external lyrics lookup failed', cause);
      result = { artist, title, lyrics: null, status: 'error' };
    }
    this.lookup.remember(id, result);
    if (id === this.trackId()) this.show(result);
  }

  // why: seed only from real ID3 tags. Filenames have no stable "Artist - Title"
  //      pattern, so a guess would silently search for the wrong song.
  private reset(): void {
    const track = this.track();
    const previous = this.lookup.recall(track.id);
    if (previous) return this.show(previous);
    this.artist.set(track.artist?.trim() ?? '');
    this.title.set(track.title?.trim() ?? '');
    this.status.set('idle');
    this.lyrics.set(null);
  }

  private show(search: LyricsSearch): void {
    this.artist.set(search.artist);
    this.title.set(search.title);
    this.status.set(search.status);
    this.lyrics.set(search.lyrics);
  }
}
