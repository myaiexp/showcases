// crashcat example: Collide Point: Any
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Collide Point: Any',
  summary:
    "A probe point drifts over a few solids; the any collector answers whether the point is inside any body, and the probe turns green when it is.",
  section: 'Queries',
  tags: ['collidePoint', 'createAnyCollidePointCollector', 'createDefaultCollidePointSettings'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/query.ts', 'repo/src/collision/collide-point-vs-shape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
