// crashcat example: Updating a Body's Shape
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Updating a Body's Shape",
  summary:
    "A body swaps its shape between box, sphere and capsule with updateShape and its mass and inertia are recomputed.",
  section: "Rigid Bodies",
  tags: ["rigidBody.updateShape", "body.shape"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
