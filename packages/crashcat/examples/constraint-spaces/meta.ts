// crashcat example: Local vs World Space
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Local vs World Space',
  summary:
    "Two identical flaps are hinged to two identical bars: the left constraint gives its attachment points in world coordinates, the right one as offsets from each body's centre with ConstraintSpace.LOCAL; both swing the same.",
  section: 'Constraints',
  tags: ['ConstraintSpace.WORLD', 'ConstraintSpace.LOCAL', 'hingeConstraint.create', 'pointA', 'pointB'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/six-dof-constraint.ts', 'repo/src/constraints/constraints.ts', 'repo/src/constraints/hinge-constraint.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
