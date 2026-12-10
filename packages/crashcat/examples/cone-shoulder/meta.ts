// crashcat example: Cone Constraint: Half Cone Angle
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Cone Constraint: Half Cone Angle',
  summary:
    "An arm hangs from a shoulder on a cone constraint and is flicked about at random; its twist axis can never leave the translucent cone, whose half angle is changed with setHalfConeAngle.",
  section: 'Constraints',
  tags: ['coneConstraint.create', 'coneConstraint.setHalfConeAngle', 'halfConeAngle', 'twistAxisA'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/cone-constraint.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
