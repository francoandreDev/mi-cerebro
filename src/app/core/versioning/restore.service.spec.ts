import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AutosaveService } from '@core/autosave/autosave.service';
import { FsLockService } from '@core/fs/fs-lock.service';
import { FsService } from '@core/fs/fs.service';
import { WorkspaceService } from '@core/fs/workspace.service';

import { AutocommitService } from './autocommit.service';
import { OpfsGitRootService } from './opfs-git-root';
import { RestoreService } from './restore.service';
import { VersioningService } from './versioning.service';

describe('RestoreService', () => {
  const writeFile = vi.fn().mockResolvedValue(undefined);
  const unlink = vi.fn().mockResolvedValue(undefined);
  const readBlob = vi.fn();
  const commitAll = vi.fn();
  const commitNow = vi.fn().mockResolvedValue(undefined);
  let service: RestoreService;

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: WorkspaceService, useValue: { root: () => ({}) } },
        { provide: FsService, useValue: {} },
        { provide: OpfsGitRootService, useValue: { getGitDir: async () => null } },
        { provide: AutosaveService, useValue: { flushAll: vi.fn().mockResolvedValue(undefined) } },
        { provide: AutocommitService, useValue: { commitNow } },
        { provide: VersioningService, useValue: { readBlob, commitAll } },
        {
          provide: FsLockService,
          useValue: { withLock: (run: () => Promise<unknown>) => run() },
        },
      ],
    });
    service = TestBed.inject(RestoreService);
    vi.spyOn(
      service as unknown as { adapter: () => Promise<unknown> },
      'adapter',
    ).mockResolvedValue({ promises: { writeFile, unlink } });
  });

  it('writes each file from its version, removes the absent ones and commits once', async () => {
    const blob = new Uint8Array();
    readBlob.mockResolvedValue(blob);
    await service.restoreFiles([
      { oid: 'aaaaaaaa', filepath: 'notes/a.json' },
      { oid: null, filepath: 'notes/b.json' },
    ]);
    expect(writeFile).toHaveBeenCalledExactlyOnceWith('/notes/a.json', blob);
    expect(unlink).toHaveBeenCalledExactlyOnceWith('/notes/b.json');
    expect(commitNow).toHaveBeenCalledTimes(1);
  });

  it('leaves the disk as it was when one of the versions cannot be read', async () => {
    readBlob.mockResolvedValueOnce(new Uint8Array([1])).mockRejectedValueOnce(new Error('gone'));
    await expect(
      service.restoreFiles([
        { oid: 'aaaaaaaa', filepath: 'notes/a.json' },
        { oid: 'bbbbbbbb', filepath: 'notes/b.json' },
      ]),
    ).rejects.toThrow();
    expect(writeFile).not.toHaveBeenCalled();
    expect(commitNow).not.toHaveBeenCalled();
  });

  it('lets the caller know when the current state could not be recorded', async () => {
    commitAll.mockRejectedValue(new Error('disk full'));
    await expect(service.saveCurrent('x')).rejects.toThrow('disk full');
  });
});
