// crashcat example: Distance Constraint: Springs
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Distance Constraint: Springs',
  summary:
    "Three bobs hang on distance constraints with soft limit springs of different frequency and damping, each released from a stretched position.",
  section: 'Constraints',
  tags: ['distanceConstraint.create', 'SpringSettings', 'SpringMode.FREQUENCY_AND_DAMPING', 'frequencyOrStiffness', 'damping'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/distance-constraint.ts', 'repo/src/constraints/constraint-part/spring-settings.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
