// crashcat example: Material Combine Modes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Material Combine Modes",
  summary:
    "A bouncy ball and a dead ball hit pads set to different restitution combine modes (AVERAGE, MIN, MAX, MULTIPLY) and rebound differently.",
  section: "Rigid Bodies",
  tags: ["MaterialCombineMode", "restitutionCombineMode"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts", "repo/src/constraints/combine-material.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
