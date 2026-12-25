import type { Track } from '../models/music.types';

export function formatDuration(ms: number | null | undefined): string | null {
  if (ms === null || ms === undefined || ms <= 0) return null;
  return formatSeconds(Math.round(ms / 1000));
}

export function formatSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = (total % 60).toString().padStart(2, '0');
  return h > 0 ? `${h}:${m.toString().padStart(2, '0')}:${s}` : `${m}:${s}`;
}

/** Total length, or null when any track still has no known duration. */
export function totalDuration(tracks: readonly Track[]): string | null {
  let ms = 0;
  for (const track of tracks) {
    if (track.durationMs === null || track.durationMs <= 0) return null;
    ms += track.durationMs;
  }
  return formatDuration(ms);
}

// why: files without ID3 tags only have their filename. Dropping the extension and a
//      zero-padded or punctuated track number ("07 boceto.mp3", "3 - Ruta.mp3") is
//      safe; a bare number is not ("99 Luftballons").
export function trackTitle(track: Pick<Track, 'title' | 'originalName'>): string {
  const title = track.title?.trim();
  if (title) return title;
  const base = track.originalName.replace(/\.mp3$/i, '').trim();
  const clean = base.replace(/^(?:0\d{1,2}[\s._-]+|\d{1,3}(?:\s*[._-])+\s*)(?=\S)/, '');
  const name = clean || base || track.originalName;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function trackArtist(track: Pick<Track, 'artist'>): string | null {
  return track.artist?.trim() || null;
}

export function matchesTrack(track: Track, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (q === '') return true;
  return [track.originalName, track.title, track.artist, track.album, track.albumArtist].some(
    (field) => field?.toLowerCase().includes(q) === true,
  );
}
