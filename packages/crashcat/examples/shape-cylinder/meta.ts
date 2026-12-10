// crashcat example: Cylinder
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Cylinder",
  summary:
    "Coin-like cylinders pour into a bin and stack up; cylinder.create takes halfHeight and radius, and its axis is y.",
  section: "Shapes",
  tags: ["cylinder.create", "halfHeight"],
  docs: ["repo/README.md", "repo/src/shapes/cylinder.ts", "repo/docs/shapes.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
