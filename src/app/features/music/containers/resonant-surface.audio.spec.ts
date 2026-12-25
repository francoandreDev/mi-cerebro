import {
  INNER_RING,
  OUTER_RING,
  advanceRipples,
  decideRipple,
  ringRadii,
  spectrumBands,
} from './resonant-surface.audio';

describe('resonant-surface audio', () => {
  it('is a plain circle in silence', () => {
    const radii = ringRadii(spectrumBands(new Uint8Array(1024), 8), 0, INNER_RING);
    expect(new Set(radii)).toEqual(new Set([INNER_RING.radius]));
  });

  it('swings with the sound without touching the cover or leaving the surface', () => {
    const loud = spectrumBands(new Uint8Array(1024).fill(255), 8);
    for (const ring of [INNER_RING, OUTER_RING]) {
      const radii = ringRadii(loud, 1, ring);
      expect(Math.max(...radii)).toBeLessThan(0.5);
      expect(Math.min(...radii)).toBeGreaterThan(0.32);
      expect(new Set(radii).size).toBeGreaterThan(1);
    }
  });

  it('places energy where the spectrum has it', () => {
    const buf = new Uint8Array(1024);
    buf.fill(255, 2, 6);
    const bands = spectrumBands(buf, 8);
    expect(bands[0]).toBe(1);
    expect(bands[7]).toBe(0);
  });

  it('sends a ripple on a bass hit and lets it fade', () => {
    expect(decideRipple(40, 40)).toBeNull();
    const ripple = decideRipple(200, 40);
    expect(ripple).not.toBeNull();
    expect(advanceRipples([ripple!], 0.05)).toHaveLength(1);
    expect(advanceRipples([ripple!], 2)).toHaveLength(0);
  });
});
