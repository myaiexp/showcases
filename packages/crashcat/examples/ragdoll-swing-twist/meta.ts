// crashcat example: Swing-Twist Ragdoll
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Swing-Twist Ragdoll',
  summary:
    "A ragdoll of a torso, head and four limbs is joined by swing-twist constraints with per-joint cone and twist limits; it is dropped onto a ramp, flops down it and is dropped again.",
  section: 'Constraints',
  tags: ['swingTwistConstraint.create', 'normalHalfConeAngle', 'planeHalfConeAngle', 'twistMinAngle', 'twistMaxAngle', 'capsule.create'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/swing-twist-constraint.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
