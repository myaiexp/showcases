// crashcat example: Cast Shape vs Shape
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cast Shape vs Shape',
  summary:
    "A sphere is swept at a rotating convex hull with castShapeVsShape and no world; a ghost sphere sits where the cast says they first touch, with the contact point and normal.",
  section: 'Queries',
  tags: ['castShapeVsShape', 'createClosestCastShapeCollector', 'createDefaultCastShapeSettings', 'CastShapeStatus'],
  docs: ['repo/README.md', 'repo/src/collision/narrowphase.ts', 'repo/src/collision/cast-shape-vs-shape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
