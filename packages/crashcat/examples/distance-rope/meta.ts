// crashcat example: Distance Constraint: Rope and Rod
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Distance Constraint: Rope and Rod',
  summary:
    "Two balls hang from the same height, one on a rope with minDistance and maxDistance and the other on a rod that keeps its starting distance; both are thrown sideways.",
  section: 'Constraints',
  tags: ['distanceConstraint.create', 'minDistance', 'maxDistance', 'distanceConstraint.setDistance'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/distance-constraint.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
