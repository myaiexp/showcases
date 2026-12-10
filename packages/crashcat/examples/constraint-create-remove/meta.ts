// crashcat example: Constraints: Create, Disable, Remove
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Constraints: Create, Disable, Remove',
  summary:
    "A ball swings from a pivot on a point constraint; the constraint is then disabled with enabled = false (the ball flies off), removed, and finally created again.",
  section: 'Constraints',
  tags: ['pointConstraint.create', 'pointConstraint.remove', 'Constraint.enabled', 'ConstraintSpace.WORLD'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/point-constraint.ts', 'repo/src/constraints/constraints.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
