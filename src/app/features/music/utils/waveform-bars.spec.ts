import { waveformPath } from './waveform-bars';

const BARS = 96;
const sizes = (d: string): number[] => [...d.matchAll(/v([\d.]+)/g)].map((m) => Number(m[1]));

describe('waveformPath', () => {
  it('draws flat bars while there is no data', () => {
    const bars = sizes(waveformPath(null, BARS));
    expect(bars).toHaveLength(BARS);
    expect(new Set(bars)).toEqual(new Set([4]));
  });

  it('keeps the loudest peak of each bucket, also with fewer peaks than bars', () => {
    const peaks = new Float32Array(BARS * 4);
    peaks[5] = 1;
    const bars = sizes(waveformPath(peaks, BARS));
    expect(bars[0]).toBe(4);
    expect(bars[1]).toBe(48);
    expect(sizes(waveformPath(new Float32Array([1]), BARS))).toEqual(Array(BARS).fill(48));
  });
});
