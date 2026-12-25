import { DestroyRef, inject, signal, type Signal } from '@angular/core';

// Live result of a CSS media query. Call in an injection context. Without matchMedia
// (unit tests) it reports `fallback`.
export const mediaQuery = (query: string, fallback = true): Signal<boolean> => {
  const list = typeof matchMedia === 'function' ? matchMedia(query) : null;
  const matches = signal(list?.matches ?? fallback);
  const update = (): void => matches.set(list?.matches ?? fallback);
  list?.addEventListener('change', update);
  inject(DestroyRef).onDestroy(() => list?.removeEventListener('change', update));
  return matches.asReadonly();
};
