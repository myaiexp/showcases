// crashcat example: Slider Constraint: Position Motor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Slider Constraint: Position Motor',
  summary:
    "Three blocks on horizontal sliders are driven to alternating target positions by position motors with different spring frequency and damping.",
  section: 'Constraints',
  tags: ['sliderConstraint.setMotorState', 'sliderConstraint.setTargetPosition', 'MotorState.POSITION', 'springSettings.frequencyOrStiffness', 'springSettings.damping'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/slider-constraint.ts', 'repo/src/constraints/constraint-part/motor-settings.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
