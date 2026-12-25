export const FILE_COLLECTION_SCHEMA_VERSION = 3;
export const FILE_KIND = 'file';
export const FILES_DIR = 'files';
export const COLLECTION_META_FILE = '_collection.json';
export const ITEMS_DIR = 'items';

export interface FileItem {
  readonly id: string;
  readonly originalName: string;
  readonly displayName?: string;
  readonly mime: string;
  readonly ext: string;
  readonly bytes: number;
  readonly addedAt: string;
  // why: percent-of-board coordinates (0-100), only meaningful when the
  // collection has `freeLayout: true`. Undefined means "not dragged yet" —
  // the board falls back to a deterministic hash-based scatter for display
  // so items don't stack at the origin, without writing a position to disk
  // until the user actually drags it (see bookshelf-projections precedent:
  // percent-of-container avoids resize/overflow bookkeeping).
  readonly x?: number;
  readonly y?: number;
}

export const displayLabel = (item: FileItem): string =>
  item.displayName && item.displayName.trim() !== '' ? item.displayName : item.originalName;

export interface FileCollection {
  readonly id: string;
  readonly title: string;
  readonly tags: readonly string[];
  readonly order: readonly string[];
  readonly items: readonly FileItem[];
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly schemaVersion: number;
  readonly position?: string;
  readonly freeLayout?: boolean;
  readonly [key: string]: unknown;
}

export interface FileCollectionSummary {
  readonly id: string;
  readonly title: string;
  readonly updatedAt: string;
  readonly tags: readonly string[];
  readonly folder: string;
  readonly itemCount: number;
  readonly bytes: number;
  readonly fileNames: readonly string[];
  readonly position: string;
}

export const extFromName = (name: string, fallback = 'bin'): string => {
  const dot = name.lastIndexOf('.');
  if (dot < 0) return fallback;
  const ext = name.slice(dot + 1).toLowerCase();
  return ext === '' ? fallback : ext;
};

const UNITS = ['B', 'KB', 'MB', 'GB'] as const;

/** "23,4 KB". `digits` is the most decimals shown; trailing zeros are dropped. */
export const formatBytes = (bytes: number, digits = 1): string => {
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit++;
  }
  const text = Number(value.toFixed(unit === 0 ? 0 : digits)).toString();
  return `${text.replace('.', ',')} ${UNITS[unit]}`;
};

// why: a renamed file keeps its original extension on the way out, so the OS still
//      recognises the format even if the user dropped or changed it.
export const downloadName = (item: FileItem): string => {
  const chosen = displayLabel(item);
  if (chosen === item.originalName) return chosen;
  return chosen.toLowerCase().endsWith(`.${item.ext.toLowerCase()}`)
    ? chosen
    : `${chosen}.${item.ext}`;
};
