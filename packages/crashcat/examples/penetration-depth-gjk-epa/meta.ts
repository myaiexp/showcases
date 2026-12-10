// crashcat example: Penetration Depth: GJK then EPA
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Penetration Depth: GJK then EPA',
  summary:
    "A sphere pushes slowly through a box; penetrationDepthStepGJK settles shallow overlaps within the convex radius, and when the shapes truly overlap it reports INDETERMINATE so penetrationDepthStepEPA is run for the penetration axis and the two deepest points.",
  section: 'Collision Algorithms',
  tags: ['penetrationDepthStepGJK', 'penetrationDepthStepEPA', 'PenetrationDepthStatus', 'createPenetrationDepth', 'createSimplex'],
  docs: ['repo/README.md', 'repo/src/collision/penetration.ts', 'repo/src/shapes/convex.ts', 'repo/src/collision/support.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
