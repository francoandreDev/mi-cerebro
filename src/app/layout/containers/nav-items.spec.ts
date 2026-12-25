import { navKeyForUrl } from './nav-items';

describe('navKeyForUrl', () => {
  it('treats the root as Hoy, with or without a query', () => {
    expect(navKeyForUrl('/')).toBe('today');
    expect(navKeyForUrl('/?x=1')).toBe('today');
  });

  it('keeps the section active on its detail pages', () => {
    expect(navKeyForUrl('/notes/una-nota--123')).toBe('notes');
    expect(navKeyForUrl('/books/x/leer?ch=2')).toBe('books');
  });

  it('groups the four backup routes', () => {
    for (const url of ['/history', '/variants/merge?into=a', '/sync', '/trash#x']) {
      expect(navKeyForUrl(url)).toBe('backup');
    }
  });

  it('has no section for internal routes', () => {
    expect(navKeyForUrl('/dev')).toBeNull();
    expect(navKeyForUrl('/guide')).toBeNull();
  });
});
