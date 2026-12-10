// crashcat example: Static Compound
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Static Compound",
  summary:
    "A ring of pillars, lintels and steps is one static body built with staticCompound.create and its BVH, and balls bounce around inside it.",
  section: "Shapes",
  tags: ["staticCompound.create", "bvhMaxLeafChildren"],
  docs: ["repo/README.md", "repo/src/shapes/static-compound.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
