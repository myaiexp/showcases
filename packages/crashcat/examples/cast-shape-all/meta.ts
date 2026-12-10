// crashcat example: Cast Shape: All
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cast Shape: All',
  summary:
    "A capsule is swept through a scattered row of blocks; the all collector lists every body it would touch along the way, and those bodies light up.",
  section: 'Queries',
  tags: ['castShape', 'createAllCastShapeCollector', 'CastShapeStatus', 'AllCastShapeCollector.hits'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/query.ts', 'repo/src/collision/cast-shape-vs-shape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
