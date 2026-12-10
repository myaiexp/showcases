// crashcat example: Query Filter: From a Body and Copies
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Query Filter: From a Body and Copies',
  summary:
    "A pawn casts rays with a filter built by setFromBody, so it sees only the layers it collides with and ghost walls are invisible to it; a copy of that filter with the crate layer turned off sees through crates as well.",
  section: 'Queries',
  tags: ['filter.setFromBody', 'filter.copy', 'filter.disableObjectLayer', 'filter.create', 'enableCollision'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/filter.ts', 'repo/src/layers.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
