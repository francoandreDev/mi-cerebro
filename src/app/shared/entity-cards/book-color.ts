// why: bindings of a book keep the hue derived from its id, but
//      they carry white lettering: yellows and greens at the same lightness fall
//      under 4.5:1, so each hue is darkened until the title reads.
const MIN_CONTRAST = 5.5;

export const seedHash = (seed: string): number => {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const linear = (c: number): number => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** WCAG contrast of an HSL color (0-360, 0-100, 0-100) against white. */
export const contrastWithWhite = (hue: number, sat: number, light: number): number => {
  const s = sat / 100;
  const l = light / 100;
  const channel = (n: number): number => {
    const k = (n + hue / 30) % 12;
    return linear(l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return 1.05 / (0.2126 * channel(0) + 0.7152 * channel(8) + 0.0722 * channel(4) + 0.05);
};

/** Binding color of a book or chapter, readable under white text. */
export const bookColor = (id: string, accent?: string | null): string => {
  if (accent) return accent;
  const h = seedHash(id);
  const hue = h % 360;
  const sat = 45 + (h % 20);
  let light = 25 + ((h >>> 8) % 11);
  while (contrastWithWhite(hue, sat, light) < MIN_CONTRAST) light--;
  return `hsl(${hue}deg ${sat}% ${light}%)`;
};
