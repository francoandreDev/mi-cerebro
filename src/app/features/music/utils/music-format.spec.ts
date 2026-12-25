import type { Track } from '../models/music.types';

import { formatSeconds, matchesTrack, totalDuration, trackTitle } from './music-format';

const track = (patch: Partial<Track>): Track => ({
  id: 'x',
  originalName: 'x.mp3',
  addedAt: '',
  bytes: 1,
  durationMs: 60_000,
  tags: [],
  ...patch,
});

describe('music-format', () => {
  it('prefers the tagged title and cleans up filenames', () => {
    expect(trackTitle({ title: 'Ruta 3', originalName: '06 Ruta 3.mp3' })).toBe('Ruta 3');
    expect(trackTitle({ originalName: '07 boceto.mp3' })).toBe('Boceto');
    expect(trackTitle({ originalName: '3 - Ruta.mp3' })).toBe('Ruta');
    expect(trackTitle({ originalName: '99 Luftballons.mp3' })).toBe('99 Luftballons');
    expect(trackTitle({ originalName: '07.mp3' })).toBe('07');
  });

  it('formats seconds, with hours when needed', () => {
    expect(formatSeconds(77)).toBe('1:17');
    expect(formatSeconds(3725)).toBe('1:02:05');
    expect(formatSeconds(Number.NaN)).toBe('0:00');
  });

  it('gives no total while a duration is unknown', () => {
    expect(totalDuration([track({}), track({ durationMs: 30_000 })])).toBe('1:30');
    expect(totalDuration([track({}), track({ durationMs: null })])).toBeNull();
  });

  it('searches title, artist, album and filename', () => {
    const t = track({ title: 'Ruta 3', artist: 'Los Andenes', album: 'Kilómetro cero' });
    expect(matchesTrack(t, 'andenes')).toBe(true);
    expect(matchesTrack(t, 'KILÓMETRO')).toBe(true);
    expect(matchesTrack(t, 'piano')).toBe(false);
  });
});
