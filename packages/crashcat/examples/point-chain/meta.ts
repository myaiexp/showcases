// crashcat example: Point Constraint: Chain
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Point Constraint: Chain',
  summary:
    "A chain of capsule links, each pair joined by a point constraint (a ball-and-socket), is released from horizontal and swings down from a fixed post.",
  section: 'Constraints',
  tags: ['pointConstraint.create', 'ConstraintSpace.WORLD', 'capsule.create'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/point-constraint.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
