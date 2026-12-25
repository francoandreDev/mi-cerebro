const HEIGHT = 60;
const MAX_BAR = 48;
const MIN_BAR = 4;

/** One vertical stroke per bar, on a `bars` x 60 grid. Flat without peaks. */
export function waveformPath(peaks: Float32Array | null, bars: number): string {
  let d = '';
  for (let i = 0; i < bars; i++) {
    const size = Math.max(MIN_BAR, bucketPeak(peaks, i, bars) * MAX_BAR);
    d += `M${i + 0.5} ${((HEIGHT - size) / 2).toFixed(1)}v${size.toFixed(1)}`;
  }
  return d;
}

function bucketPeak(peaks: Float32Array | null, bar: number, bars: number): number {
  if (peaks === null || peaks.length === 0) return 0;
  const start = Math.floor((bar * peaks.length) / bars);
  const end = Math.max(start + 1, Math.floor(((bar + 1) * peaks.length) / bars));
  let max = 0;
  for (let i = start; i < end; i++) max = Math.max(max, peaks[i] ?? 0);
  return max;
}
