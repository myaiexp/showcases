// crashcat example: Convex Hull Builder
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Convex Hull Builder',
  summary:
    "A swarm of drifting points goes into convexHullBuilder.initialize every frame; the faces that come out are drawn as a translucent shell with its edges, and the points that end up as hull vertices light up.",
  section: 'Collision Algorithms',
  tags: ['convexHullBuilder.create', 'convexHullBuilder.initialize', 'convexHullBuilder.getCenterOfMassAndVolume', 'convexHullBuilder.Result'],
  docs: ['repo/README.md', 'repo/src/shapes/utils/convex-hull-builder.ts', 'repo/src/shapes/convex-hull.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
