import type { Routes } from '@angular/router';

export const guideRoutes: Routes = [
  { path: '', loadComponent: () => import('./guide.container').then((m) => m.GuideContainer) },
];
