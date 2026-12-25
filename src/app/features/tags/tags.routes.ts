import type { Routes } from '@angular/router';

import { entityReadyResolver } from '@core/fs/entity-ready.guard';
import { optionalIdMatcher } from '@core/routing/optional-id.matcher';

export const tagsRoutes: Routes = [
  {
    matcher: optionalIdMatcher,
    loadComponent: () => import('./containers/tags.container').then((m) => m.TagsContainer),
    resolve: { ready: entityReadyResolver },
  },
];
