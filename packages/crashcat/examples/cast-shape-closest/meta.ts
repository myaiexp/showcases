// crashcat example: Cast Shape: Closest
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cast Shape: Closest',
  summary:
    "A sphere is swept along a line through a few solids; the closest collector gives the fraction where it first touches something, drawn as a ghost sphere with the contact point and normal.",
  section: 'Queries',
  tags: ['castShape', 'createClosestCastShapeCollector', 'createDefaultCastShapeSettings', 'CastShapeStatus'],
  docs: ['repo/README.md', 'repo/docs/queries.ts', 'repo/src/query.ts', 'repo/src/collision/cast-shape-vs-shape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
