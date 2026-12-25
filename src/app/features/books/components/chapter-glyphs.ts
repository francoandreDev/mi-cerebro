import { seedHash } from '@shared/entity-cards/book-color';

// Small ornaments (24x24 strokes) so chapters without a photo are told apart.
const GLYPHS: readonly string[] = [
  'M12 4v16M4 12h16M6 6l12 12M18 6L6 18',
  'M12 3l3 6 6 3-6 3-3 6-3-6-6-3 6-3z',
  'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14M12 9v6M9 12h6',
  'M12 4l8 8-8 8-8-8z',
  'M5 19Q5 5 19 5 19 19 5 19M5 19L15 9',
];

export const chapterGlyph = (id: string): string =>
  GLYPHS[(seedHash(id) >>> 12) % GLYPHS.length] ?? '';
