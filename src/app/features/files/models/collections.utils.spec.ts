import { visibleCollections, visibleItems } from './collections.utils';
import {
  downloadName,
  formatBytes,
  type FileCollectionSummary,
  type FileItem,
} from './file-collection.types';
import { variantOf } from './file-variant';

const collection = (title: string, folder: string, fileNames: string[]): FileCollectionSummary => ({
  id: title,
  title,
  folder,
  fileNames,
  updatedAt: '',
  tags: [],
  itemCount: fileNames.length,
  bytes: 0,
  position: '',
});
const item = (originalName: string, extra: Partial<FileItem> = {}): FileItem => ({
  id: originalName,
  originalName,
  mime: '',
  ext: 'pdf',
  bytes: 1,
  addedAt: '',
  ...extra,
});

describe('visibleCollections', () => {
  const all = [collection('Casa', '', ['Jardín.pdf']), collection('Viaje', 'viejos', ['mapa.zip'])];

  it('shows the current folder when nothing is typed', () => {
    expect(visibleCollections(all, 'viejos', ' ').map((c) => c.id)).toEqual(['Viaje']);
  });
  it('searches file names in every folder, ignoring accents', () => {
    expect(visibleCollections(all, 'viejos', 'jardin').map((c) => c.id)).toEqual(['Casa']);
  });
});

describe('visibleItems', () => {
  const items = [item('a.pdf'), item('b.pdf', { displayName: 'Contrato' })];

  it('matches the visible name', () => {
    expect(visibleItems(items, 'contrato').map((i) => i.id)).toEqual(['b.pdf']);
  });
  it('keeps every file when only the collection matched', () => {
    expect(visibleItems(items, 'zzz')).toBe(items);
  });
});

describe('file formatting', () => {
  it('uses a decimal comma and drops trailing zeros', () => {
    expect(formatBytes(24_000)).toBe('23,4 KB');
    expect(formatBytes(96_000, 0)).toBe('94 KB');
    expect(formatBytes(2 * 1024 * 1024)).toBe('2 MB');
    expect(formatBytes(12)).toBe('12 B');
  });
  it('keeps the extension of a renamed file', () => {
    expect(downloadName(item('a.pdf', { displayName: 'Contrato' }))).toBe('Contrato.pdf');
    expect(downloadName(item('a.pdf', { displayName: 'B.PDF' }))).toBe('B.PDF');
  });
  it('falls back to the extension when the type is generic', () => {
    expect(variantOf(item('x.zip', { mime: 'application/octet-stream' }))).toBe('envelope');
    expect(variantOf(item('x.dat', { mime: 'image/png' }))).toBe('polaroid');
  });
});
