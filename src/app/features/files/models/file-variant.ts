import { extFromName, type FileItem } from './file-collection.types';

export type FileArtifactVariant =
  | 'polaroid'
  | 'pdf-sheet'
  | 'thermal-receipt'
  | 'envelope'
  | 'cassette'
  | 'vhs'
  | 'postit';

const BY_MIME: readonly (readonly [RegExp, FileArtifactVariant])[] = [
  [/^image\//, 'polaroid'],
  [/^application\/pdf$/, 'pdf-sheet'],
  [/^audio\//, 'cassette'],
  [/^video\//, 'vhs'],
  [/^(text\/|application\/json$)/, 'thermal-receipt'],
  [/^application\/(zip|x-7z-compressed|x-rar-compressed|gzip|x-tar)$/, 'envelope'],
];

const BY_EXT: Readonly<Record<string, FileArtifactVariant>> = {
  pdf: 'pdf-sheet',
  mp3: 'cassette',
  wav: 'cassette',
  ogg: 'cassette',
  m4a: 'cassette',
  flac: 'cassette',
  mp4: 'vhs',
  mov: 'vhs',
  mkv: 'vhs',
  webm: 'vhs',
  avi: 'vhs',
  zip: 'envelope',
  '7z': 'envelope',
  rar: 'envelope',
  gz: 'envelope',
  tar: 'envelope',
  txt: 'thermal-receipt',
  md: 'thermal-receipt',
  csv: 'thermal-receipt',
  json: 'thermal-receipt',
  log: 'thermal-receipt',
};

// why: the browser often reports no type (or octet-stream) for a dropped file, so
//      the extension is the fallback.
export const variantOf = (item: Pick<FileItem, 'mime' | 'originalName'>): FileArtifactVariant => {
  const mime = item.mime.toLowerCase();
  const match = BY_MIME.find(([pattern]) => pattern.test(mime));
  return match?.[1] ?? BY_EXT[extFromName(item.originalName, '')] ?? 'postit';
};

export const extLabelOf = (item: Pick<FileItem, 'originalName'>): string =>
  extFromName(item.originalName, '').toUpperCase() || 'BIN';
