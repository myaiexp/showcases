// crashcat example: Moving Kinematic Platform
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Moving Kinematic Platform",
  summary:
    "A kinematic platform slides back and forth with moveKinematic and carries boxes along with it by friction.",
  section: "Rigid Bodies",
  tags: ["rigidBody.moveKinematic", "MotionType.KINEMATIC"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
