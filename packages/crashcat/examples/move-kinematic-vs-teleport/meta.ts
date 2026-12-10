// crashcat example: moveKinematic vs setTransform
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "moveKinematic vs setTransform",
  summary:
    "Two kinematic platforms follow the same path: moveKinematic carries the box on top, while setTransform teleports the platform from under it.",
  section: "Rigid Bodies",
  tags: ["rigidBody.moveKinematic", "rigidBody.setTransform"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
