// crashcat example: Reusing Shapes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Reusing Shapes",
  summary:
    "Dozens of bodies share one convex hull shape object, and the readout counts the distinct shape instances in use.",
  section: "Shapes",
  tags: ["body.shape", "convexHull.create"],
  docs: ["repo/README.md", "repo/src/shapes/convex-hull.ts", "repo/docs/shapes.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
