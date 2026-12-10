// crashcat example: Six-DOF Constraint: Motors per Axis
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Six-DOF Constraint: Motors per Axis',
  summary:
    "A turntable slides along x on a position motor while a velocity motor spins it about y, both on one six-DOF constraint using SixDOFAxis to pick the axes.",
  section: 'Constraints',
  tags: ['sixDOFConstraint.setMotorState', 'sixDOFConstraint.setTargetPositionCS', 'sixDOFConstraint.setTargetAngularVelocityCS', 'SixDOFAxis', 'MotorState'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/six-dof-constraint.ts', 'repo/src/constraints/constraint-part/motor-settings.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
