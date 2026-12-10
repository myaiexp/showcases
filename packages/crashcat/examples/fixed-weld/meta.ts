// crashcat example: Fixed Constraint: Breakable Weld
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fixed Constraint: Breakable Weld',
  summary:
    "A plank is welded to a wall with a fixed constraint; a light ball bounces off it, then a ball dropped from higher makes the weld's total lambda exceed a limit and the weld is removed, so the plank falls.",
  section: 'Constraints',
  tags: ['fixedConstraint.create', 'fixedConstraint.getTotalLambdaPosition', 'fixedConstraint.getTotalLambdaRotation', 'fixedConstraint.remove', 'autoDetectPoint'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/fixed-constraint.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
