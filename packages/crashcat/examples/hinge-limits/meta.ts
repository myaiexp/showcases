// crashcat example: Hinge Constraint: Hard and Soft Limits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hinge Constraint: Hard and Soft Limits',
  summary:
    "Two flaps swing on horizontal hinges with the same angle limits; the left one stops dead against a hard limit and the right one bounces off a soft spring limit.",
  section: 'Constraints',
  tags: ['hingeConstraint.create', 'limitsMin', 'limitsMax', 'limitsSpringSettings', 'hingeConstraint.getCurrentAngle'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/hinge-constraint.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
