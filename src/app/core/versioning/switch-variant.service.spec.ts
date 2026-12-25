import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { AutosaveService } from '@core/autosave/autosave.service';
import { FsLockService } from '@core/fs/fs-lock.service';
import { FsService } from '@core/fs/fs.service';
import { WorkspaceRefreshService } from '@core/fs/workspace-refresh.service';
import { WorkspaceService } from '@core/fs/workspace.service';
import { SearchFamilyPrimingService } from '@core/search/search-family-priming.service';
import { SearchIndexService } from '@core/search/search-index.service';

import { OpfsGitRootService } from './opfs-git-root';
import { SwitchVariantService } from './switch-variant.service';
import { VariantsService } from './variants.service';
import { VersioningService } from './versioning.service';

describe('SwitchVariantService', () => {
  it('writes what was just typed before switching, without waiting for itself', async () => {
    const steps: string[] = [];
    const variants = ['principal', 'corta'].map((id) => ({ id, refs: { main: id } }));
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AutosaveService,
          useFactory: (lock: FsLockService) => ({
            // Same as the real one: every pending save writes under the shared lock.
            flushAll: () => lock.withLock(async () => void steps.push('text')),
          }),
          deps: [FsLockService],
        },
        {
          provide: VersioningService,
          useValue: {
            commitAll: vi.fn(async () => {
              steps.push('version');
              throw new Error('stop before git');
            }),
          },
        },
        {
          provide: VariantsService,
          useValue: { getActive: () => variants[0], file: () => ({ variants }) },
        },
        { provide: WorkspaceService, useValue: { root: () => ({}) } },
        { provide: OpfsGitRootService, useValue: { getGitDir: async () => null } },
        { provide: FsService, useValue: {} },
        { provide: WorkspaceRefreshService, useValue: {} },
        { provide: SearchFamilyPrimingService, useValue: {} },
        { provide: SearchIndexService, useValue: {} },
      ],
    });

    const service = TestBed.inject(SwitchVariantService);
    await expect(service.switchTo('corta')).rejects.toMatchObject({ code: 'MCB-VER-007' });

    expect(steps).toEqual(['text', 'version']);
    expect(service.switching()).toBeNull();
  });
});
