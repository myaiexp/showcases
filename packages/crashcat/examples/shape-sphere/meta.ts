// crashcat example: Sphere
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Sphere",
  summary:
    "Four spheres of radius 0.3 to 0.9 race down a ramp; sphere.create takes a radius and an optional density, and roll rate depends on radius, not mass.",
  section: "Shapes",
  tags: ["sphere.create", "density"],
  docs: ["repo/README.md", "repo/src/shapes/sphere.ts", "repo/docs/shapes.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
