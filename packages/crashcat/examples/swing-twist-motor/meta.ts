// crashcat example: Swing-Twist Constraint: Orientation Motor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Swing-Twist Constraint: Orientation Motor',
  summary:
    "A limb on a swing-twist constraint is driven by swing and twist position motors to a series of target orientations (a swing about one axis, a swing about another, a twist) set in constraint space.",
  section: 'Constraints',
  tags: ['swingTwistConstraint.setSwingMotorState', 'swingTwistConstraint.setTwistMotorState', 'swingTwistConstraint.setTargetOrientationCS', 'MotorState.POSITION', 'swingMotorSettings'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/swing-twist-constraint.ts', 'repo/src/constraints/constraint-part/motor-settings.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
