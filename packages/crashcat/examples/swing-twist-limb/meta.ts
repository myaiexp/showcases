// crashcat example: Swing-Twist Constraint: Limits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Swing-Twist Constraint: Limits',
  summary:
    "A limb hangs from a shoulder on a swing-twist constraint with an elliptical swing cone and a twist range; the paddle at its end shows the twist as the limb is flicked.",
  section: 'Constraints',
  tags: ['swingTwistConstraint.create', 'normalHalfConeAngle', 'planeHalfConeAngle', 'twistMinAngle', 'twistMaxAngle', 'SwingType.CONE'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/swing-twist-constraint.ts', 'repo/src/constraints/constraint-part/swing-twist-constraint-part.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
