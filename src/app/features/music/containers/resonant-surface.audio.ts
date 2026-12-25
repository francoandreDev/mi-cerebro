// why: pure audio-analysis helpers for the resonant-surface canvas. Kept out
// of the container so the component stays under the §4.4 size limit and so
// these functions can be reasoned about and tested without DOM.

export const RIPPLE_DECAY_PER_S = 0.55;
export const BASS_BIN_RANGE: readonly [number, number] = [0, 8];
export const EMA_ALPHA = 0.06;
export const BASS_TRIGGER_MARGIN = 18;
export const BASS_TRIGGER_RATIO = 1.25;
export const BASS_COOLDOWN_MS = 110;

/** Ring sizes, as a fraction of the surface's side. The cover's radius is 0.32. */
export const INNER_RING = { radius: 0.405, swing: 0.06, lobes: 32 } as const;
export const OUTER_RING = { radius: 0.445, swing: 0.04, lobes: 20 } as const;
export const RIPPLE_START = 0.33;
export const RIPPLE_END = 0.5;

const LOWEST_BIN = 2;
const HIGHEST_BIN = 420;

export const bandAverage = (buf: Uint8Array, range: readonly [number, number]): number => {
  const start = Math.max(0, range[0]);
  const end = Math.min(buf.length, range[1]);
  if (end <= start) return 0;
  let sum = 0;
  for (let i = start; i < end; i++) sum += buf[i] ?? 0;
  return sum / (end - start);
};

export const ema = (prev: number, current: number): number => prev + EMA_ALPHA * (current - prev);

export const timeDomainPeak = (buf: Uint8Array): number => {
  let peak = 0;
  for (const v of buf) {
    const sample = Math.abs(v - 128);
    if (sample > peak) peak = sample;
  }
  return peak / 128;
};

export const clamp01 = (value: number): number => (value < 0 ? 0 : value > 1 ? 1 : value);

/** Loudness (0 to 1) of `count` bands, spaced the way pitch is heard. */
export const spectrumBands = (buf: Uint8Array, count: number): number[] => {
  const ratio = HIGHEST_BIN / LOWEST_BIN;
  return Array.from({ length: count }, (_, i) => {
    const from = Math.floor(LOWEST_BIN * ratio ** (i / count));
    const to = Math.max(from + 1, Math.floor(LOWEST_BIN * ratio ** ((i + 1) / count)));
    return bandAverage(buf, [from, to]) / 255;
  });
};

/**
 * Radius of each control point, as a fraction of the side. Points alternate outward
 * and inward, so silence is a circle and sound becomes lobes. The spectrum runs from
 * low to high and back, which keeps both ends of the ring joined.
 */
export const ringRadii = (
  bands: readonly number[],
  peak: number,
  ring: { readonly radius: number; readonly swing: number; readonly lobes: number },
): number[] => {
  const half = ring.lobes / 2;
  const mean = bands.reduce((sum, band) => sum + band, 0) / Math.max(1, bands.length);
  return Array.from({ length: ring.lobes }, (_, i) => {
    const mirrored = i <= half ? i : ring.lobes - i;
    const band = bands[Math.min(bands.length - 1, Math.floor((mirrored / half) * bands.length))];
    const energy = peak === 0 ? 0 : clamp01(0.4 * peak + 0.35 * mean + 0.55 * (band ?? 0));
    return ring.radius + (i % 2 === 0 ? 1 : -1) * energy * ring.swing;
  });
};

export interface Ripple {
  /** 0 at the cover's edge, 1 at the border of the surface. */
  progress: number;
  alpha: number;
  width: number;
}

export const decideRipple = (bass: number, bassEMA: number): Ripple | null => {
  const threshold = bassEMA * BASS_TRIGGER_RATIO + BASS_TRIGGER_MARGIN;
  if (bass < threshold) return null;
  const intensity = clamp01((bass - threshold) / Math.max(20, 255 - threshold));
  return { progress: 0, alpha: 0.35 + intensity * 0.35, width: 1 + intensity * 2 };
};

export const advanceRipples = (ripples: readonly Ripple[], dt: number): Ripple[] =>
  ripples
    .map((r) => ({
      ...r,
      progress: r.progress + dt * 1.6,
      alpha: r.alpha - RIPPLE_DECAY_PER_S * dt,
    }))
    .filter((r) => r.alpha > 0.02 && r.progress < 1);
