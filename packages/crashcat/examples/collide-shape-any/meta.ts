// crashcat example: Collide Shape: Any
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Collide Shape: Any',
  summary:
    "A ghost crate glides over a floor with a few obstacles; the any collector tests whether the crate would overlap a body, so the ghost is green where it can be placed and red where it cannot.",
  section: 'Queries',
  tags: ['collideShape', 'createAnyCollideShapeCollector', 'createDefaultCollideShapeSettings'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/query.ts', 'repo/src/collision/collide-shape-vs-shape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
