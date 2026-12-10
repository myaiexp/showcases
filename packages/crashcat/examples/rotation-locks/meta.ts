// crashcat example: Rotation Locks
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "Rotation Locks",
  summary:
    "Three upright capsules take the same shove: the free one falls over, one with DOF_TRANSLATION_ONLY slides on, and one that may only turn about y spins in place.",
  section: "Rigid Bodies",
  tags: ["DOF_TRANSLATION_ONLY", "dof", "allowedDegreesOfFreedom"],
  docs: ["repo/README.md", "repo/src/body/rigid-body.ts", "repo/src/body/dof.ts"],
  provenance: 'pure',
  added: '2026-12-10',
});
