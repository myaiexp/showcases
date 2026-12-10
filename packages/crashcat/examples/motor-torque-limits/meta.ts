// crashcat example: Constraint Motors: Torque Limits
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Constraint Motors: Torque Limits',
  summary:
    "Three heavy-ended arms are driven by hinge velocity motors with different torque limits: the weak motor cannot lift the weight, the middle one lifts it slowly and the strong one swings it round.",
  section: 'Constraints',
  tags: ['motorSettings.setTorqueLimit', 'hingeConstraint.setTargetAngularVelocity', 'MotorState.VELOCITY', 'rigidBody.create'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/constraint-part/motor-settings.ts', 'repo/src/constraints/hinge-constraint.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
