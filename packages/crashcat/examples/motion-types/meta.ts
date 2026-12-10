// crashcat example: Static, Kinematic and Dynamic
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Static, Kinematic and Dynamic",
  summary:
    "Three identical walls take the same heavy ball: the static one stops it, the dynamic one is knocked over, and the kinematic one follows its script and is not pushed.",
  section: "Rigid Bodies",
  tags: ["MotionType.STATIC", "MotionType.DYNAMIC", "MotionType.KINEMATIC", "rigidBody.moveKinematic"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
