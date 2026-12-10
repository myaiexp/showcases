// crashcat example: Slider Constraint: Piston
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Slider Constraint: Piston',
  summary:
    "A piston block on a slider constraint with limits is driven back and forth by a velocity motor, reversing at each end and shoving crates along a table.",
  section: 'Constraints',
  tags: ['sliderConstraint.create', 'limitsMin', 'limitsMax', 'sliderConstraint.setMotorState', 'sliderConstraint.setTargetVelocity', 'sliderConstraint.getCurrentPosition', 'motorSettings.setForceLimit'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/slider-constraint.ts', 'repo/src/constraints/constraint-part/motor-settings.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
