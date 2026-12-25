import type { UrlMatcher } from '@angular/router';

// why: a master-detail page serves both `/section` and `/section/:id`. Two route
//      entries would rebuild the page (and lose the list's scroll and search) on
//      every selection; one matcher keeps the same instance.
export const optionalIdMatcher: UrlMatcher = (segments) => {
  if (segments.length > 1) return null;
  const [id] = segments;
  return { consumed: [...segments], posParams: id ? { id } : {} };
};
