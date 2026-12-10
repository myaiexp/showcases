// crashcat example: What each shape costs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "What each shape costs",
  summary:
    "The same pile of bodies built from spheres, boxes, capsules, cylinders or convex hulls, with the measured time per updateWorld call.",
  section: "Optimization",
  tags: ["sphere.create", "box.create", "capsule.create", "cylinder.create", "convexHull.create"],
  docs: ["repo/README.md"],
  provenance: 'pure',
  added: '2026-12-10',
});
