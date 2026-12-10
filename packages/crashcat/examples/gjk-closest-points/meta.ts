// crashcat example: GJK: Closest Points
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'GJK: Closest Points',
  summary:
    "A capsule drifts around a spinning convex hull; gjkClosestPoints returns the squared distance and the nearest point on each shape, drawn as a segment that turns red once the shapes overlap.",
  section: 'Collision Algorithms',
  tags: ['gjkClosestPoints', 'createGjkClosestPoints', 'createSupport', 'setShapeSupport', 'SupportFunctionMode'],
  docs: ['repo/README.md', 'repo/src/collision/gjk.ts', 'repo/src/collision/support.ts', 'repo/src/shapes/shapes.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
