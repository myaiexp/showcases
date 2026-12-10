// crashcat example: Hinge Constraint: Position Motor
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hinge Constraint: Position Motor',
  summary:
    "Three arms are driven to alternating target angles by position motors with different spring frequency and damping: slow and smooth, stiff and critical, stiff and springy.",
  section: 'Constraints',
  tags: ['hingeConstraint.setMotorState', 'hingeConstraint.setTargetAngle', 'MotorState.POSITION', 'springSettings.frequencyOrStiffness', 'springSettings.damping'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/hinge-constraint.ts', 'repo/src/constraints/constraint-part/motor-settings.ts', 'repo/src/constraints/constraint-part/spring-settings.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
