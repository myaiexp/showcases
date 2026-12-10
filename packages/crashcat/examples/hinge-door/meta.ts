// crashcat example: Hinge Constraint: Spring-Loaded Door
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Hinge Constraint: Spring-Loaded Door',
  summary:
    "A door on a vertical hinge is knocked open by balls; angle limits stop it, a little friction slows it and a soft position motor swings it shut again.",
  section: 'Constraints',
  tags: ['hingeConstraint.create', 'limitsMin', 'limitsMax', 'maxFrictionTorque', 'hingeConstraint.setMotorState', 'MotorState.POSITION', 'hingeConstraint.setTargetAngle'],
  docs: ['repo/README.md', 'repo/docs/constraints.ts', 'repo/src/constraints/hinge-constraint.ts', 'repo/src/constraints/constraint-part/motor-settings.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
