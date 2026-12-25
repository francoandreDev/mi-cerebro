// why: the same "which page am I on" slug is needed by the per-page
//      shortcuts filter and by the tutorial control — a single pure
//      function keeps both in sync instead of two ad-hoc url.split calls.
// why: the root is Hoy, which replaced /dashboard — it keeps that id so people who
//      already saw its tutorial are not offered it again.
export const routePageId = (url: string): string => {
  const [, first] = url.split(/[?#]/)[0]?.split('/') ?? [];
  return first || 'dashboard';
};
