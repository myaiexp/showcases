// crashcat example: Six-DOF Constraint: Free, Fixed and Limited Axes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Six-DOF Constraint: Free, Fixed and Limited Axes',
  summary:
    "Three blocks hang off one constraint type: a rail (x limited, everything else fixed), a pendulum (only z rotation free) and a bolt (y limited and y rotation free); each is flicked to show what its axes allow.",
  section: 'Constraints',
  tags: ['sixDOFConstraint.create', 'sixDOFConstraint.makeFixedAxis', 'sixDOFConstraint.makeFreeAxis', 'sixDOFConstraint.setLimitedAxis', 'SixDOFAxis'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/six-dof-constraint.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
