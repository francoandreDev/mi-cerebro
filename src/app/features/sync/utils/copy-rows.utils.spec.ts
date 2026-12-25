import { describe, expect, it } from 'vitest';

import type { RefSyncOutcome } from '@core/versioning/remote.types';
import { DEFAULT_PRINCIPAL, type Variant } from '@core/versioning/variants.types';

import { buildCopyRows } from './copy-rows.utils';

const outcome = (
  ref: string,
  status: RefSyncOutcome['status'],
  error?: string,
): RefSyncOutcome => ({
  variantId: 'principal',
  facet: 'main',
  ref,
  remoteRef: ref,
  status,
  ...(error ? { error } : {}),
});

describe('buildCopyRows', () => {
  it('shows every part as not copied before the first upload', () => {
    const [row] = buildCopyRows([DEFAULT_PRINCIPAL], null, null, []);
    expect(row?.parts.map((p) => p.status)).toEqual(['idle', 'idle', 'idle']);
  });

  it('prefers the upload result and keeps its error text', () => {
    const [row] = buildCopyRows(
      [DEFAULT_PRINCIPAL],
      [outcome('main', 'error', 'boom')],
      [outcome('main', 'ok')],
      [],
    );
    expect(row?.parts[0]).toMatchObject({ status: 'error', error: 'boom' });
  });

  it('marks a conflicting part over any other result', () => {
    const [row] = buildCopyRows([DEFAULT_PRINCIPAL], [outcome('main', 'ok')], null, ['main']);
    expect(row?.parts[0]?.status).toBe('divergent');
  });

  it('leaves out variants that are being deleted', () => {
    const doomed: Variant = { ...DEFAULT_PRINCIPAL, id: 'x', pendingDelete: true };
    expect(buildCopyRows([doomed], null, null, [])).toEqual([]);
  });
});
