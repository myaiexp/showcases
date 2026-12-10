// crashcat example: Chain Bridge
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Chain Bridge',
  summary:
    "A bridge of planks joined end to end by hinge constraints sags between two banks while balls and crates roll across it.",
  section: 'Constraints',
  tags: ['hingeConstraint.create', 'ConstraintSpace.WORLD', 'box.create'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/fixed-constraint.ts', 'repo/src/constraints/hinge-constraint.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
