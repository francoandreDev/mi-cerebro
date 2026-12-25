import type { BgSatLevel } from '@core/settings/settings.types';
import { DEFAULT_BG_HUE, computeBgHex, deriveBgScale } from '@core/theme/theme-palette';
import type { ResolvedTheme } from '@core/theme/theme.types';

import type { ThemeSample } from '../components/theme-card.component';

// why: a card has to show a theme that is NOT active, so it can't read the CSS
//      variables; these mirror --mc-bg-base, --mc-bg-elevated and --mc-fg-primary
//      of each theme in src/styles/_tokens.scss.
export const THEME_SAMPLES: Readonly<Record<ResolvedTheme, ThemeSample>> = {
  dark: { background: '#0d1117', surface: '#1c232c', ink: '#e6edf3' },
  light: { background: '#cfc8b8', surface: '#d8d2c3', ink: '#1f2328' },
};

/** Follows the system: the active side as the card, both of them in the sample. */
export function autoSample(resolved: ResolvedTheme): ThemeSample {
  const { dark, light } = THEME_SAMPLES;
  return {
    ...THEME_SAMPLES[resolved],
    surface: `linear-gradient(90deg, ${dark.surface} 50%, ${light.surface} 50%)`,
  };
}

// why: with nothing customized yet the card would look like the plain theme;
//      a green board hints that other colors are possible.
const HINT_HUE = 155;

export function customSample(
  resolved: ResolvedTheme,
  hue: number | undefined,
  level: BgSatLevel | undefined,
  touched: boolean,
): ThemeSample {
  const h = hue ?? (touched ? DEFAULT_BG_HUE[resolved] : HINT_HUE);
  const sat = level ?? 'mid';
  const scale = deriveBgScale(resolved, computeBgHex(resolved, h, sat), h, sat);
  return { background: scale.surface, surface: scale.hover, ink: THEME_SAMPLES[resolved].ink };
}
