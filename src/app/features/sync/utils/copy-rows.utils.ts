import {
  FACETS,
  type Facet,
  type RefSyncOutcome,
  type RefSyncStatus,
} from '@core/versioning/remote.types';
import { stripHeadsPrefix } from '@core/versioning/variants.io';
import type { Variant } from '@core/versioning/variants.types';

export type CopyStatus = RefSyncStatus | 'idle' | 'divergent';

export interface CopyPart {
  readonly facet: Facet;
  readonly ref: string;
  readonly status: CopyStatus;
  readonly error: string | null;
}

export interface CopyRow {
  readonly variantId: string;
  readonly name: string;
  readonly parts: readonly CopyPart[];
}

type Outcomes = readonly RefSyncOutcome[] | null;

const byRef = (outcomes: Outcomes): ReadonlyMap<string, RefSyncOutcome> =>
  new Map((outcomes ?? []).map((o) => [o.ref, o]));

/** One row per variant; an upload result wins over a download one, a conflict over both. */
export function buildCopyRows(
  variants: readonly Variant[],
  pushed: Outcomes,
  fetched: Outcomes,
  divergentRefs: readonly string[],
): readonly CopyRow[] {
  const push = byRef(pushed);
  const fetch = byRef(fetched);
  return variants
    .filter((v) => !v.pendingDelete)
    .map((v) => ({
      variantId: v.id,
      name: v.name,
      parts: FACETS.map((facet) => {
        const ref = stripHeadsPrefix(v.refs[facet]);
        const outcome = push.get(ref) ?? fetch.get(ref);
        return {
          facet,
          ref,
          status: divergentRefs.includes(ref) ? 'divergent' : (outcome?.status ?? 'idle'),
          error: outcome?.error ?? null,
        };
      }),
    }));
}
