// crashcat example: Hinge Constraint: Velocity Motor Wheel
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hinge Constraint: Velocity Motor Wheel',
  summary:
    "A paddle wheel on a hinge is driven by a velocity motor with a torque limit and flings crates dropped onto it; in the full view the speed and torque limit are sliders.",
  section: 'Constraints',
  tags: ['hingeConstraint.setMotorState', 'hingeConstraint.setTargetAngularVelocity', 'motorSettings.setTorqueLimit', 'MotorState.VELOCITY'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/hinge-constraint.ts', 'repo/src/constraints/constraint-part/motor-settings.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
