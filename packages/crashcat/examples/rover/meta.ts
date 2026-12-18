// crashcat example: Motorised rover
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Motorised rover',
  summary:
    'A chassis with a lowered centre of mass rides on four cylinder wheels, each hinged to it with a velocity motor; the front hinges sit on a turned axis, which steers it round a ring of logs and loose crates.',
  section: 'Highlights',
  tags: ['hingeConstraint.create', 'hingeConstraint.setMotorState', 'hingeConstraint.setTargetAngularVelocity', 'motorSettings.setTorqueLimit', 'MotorState.VELOCITY', 'offsetCenterOfMass.create'],
  docs: ['repo/README.md', 'repo/src/constraints/hinge-constraint.ts', 'repo/src/shapes/offset-center-of-mass.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
