// crashcat example: Forces that do nothing
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Forces that do nothing",
  summary:
    "The same upward addForce on a static, a kinematic, a 5-tonne and a 512 kg box: only dynamic bodies respond, and only once the force beats their weight.",
  section: "Common Mistakes",
  tags: ["rigidBody.addForce", "MotionType", "density"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
