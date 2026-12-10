// crashcat example: Collide Point vs Shape
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Collide Point vs Shape',
  summary:
    "A cloud of sample points surrounds a spinning convex hull; collidePointVsShape tests each one against the shape alone, and the points inside light up.",
  section: 'Queries',
  tags: ['collidePointVsShape', 'createAnyCollidePointCollector', 'createDefaultCollidePointSettings'],
  docs: ['repo/README.md', 'repo/src/collision/narrowphase.ts', 'repo/src/collision/collide-point-vs-shape.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
