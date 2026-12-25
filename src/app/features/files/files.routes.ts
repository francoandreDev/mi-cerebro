import type { Routes } from '@angular/router';

import { entityReadyResolver } from '@core/fs/entity-ready.guard';
import { optionalIdMatcher } from '@core/routing/optional-id.matcher';

export const filesRoutes: Routes = [
  {
    matcher: optionalIdMatcher,
    loadComponent: () => import('./containers/files.container').then((m) => m.FilesContainer),
    resolve: { ready: entityReadyResolver },
  },
];
