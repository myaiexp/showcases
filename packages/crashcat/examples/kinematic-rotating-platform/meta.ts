// crashcat example: Rotating Kinematic Platform
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Rotating Kinematic Platform",
  summary:
    "A kinematic disc turns with moveKinematic and flings the cylinders and boxes sitting on it outwards.",
  section: "Rigid Bodies",
  tags: ["rigidBody.moveKinematic", "quat.setAxisAngle"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
