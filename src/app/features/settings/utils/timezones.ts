const FALLBACK: readonly string[] = [
  'UTC',
  'America/Lima',
  'America/Bogota',
  'America/Mexico_City',
  'America/Argentina/Buenos_Aires',
  'America/Sao_Paulo',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/Madrid',
  'Europe/London',
  'Asia/Tokyo',
];

// why: Intl.supportedValuesOf exists in every Chromium we support; the short list
//      only covers runtimes that lack it.
export function supportedTimezones(): readonly string[] {
  try {
    return Intl.supportedValuesOf('timeZone');
  } catch {
    return FALLBACK;
  }
}
