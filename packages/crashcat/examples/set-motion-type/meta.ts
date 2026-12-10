// crashcat example: Changing the Motion Type
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Changing the Motion Type",
  summary:
    "A box is picked up (kinematic and carried), dropped (dynamic) and finally frozen in place (static) by setMotionType.",
  section: "Rigid Bodies",
  tags: ["rigidBody.setMotionType", "MotionType"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
