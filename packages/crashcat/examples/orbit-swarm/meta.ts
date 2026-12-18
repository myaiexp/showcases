// crashcat example: Orbiting swarm
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Orbiting swarm',
  summary:
    'With world gravity set to zero, an inverse-square force added towards a central sun every step keeps hundreds of bodies circling it; bodies that collide get knocked onto new orbits.',
  section: 'Highlights',
  tags: ['worldSettings.gravity', 'rigidBody.addForce', 'rigidBody.setLinearVelocity', 'motionProperties.invMass', 'linearDamping'],
  docs: ['repo/README.md', 'repo/src/body/rigid-body.ts', 'repo/src/body/motion-properties.ts'],
  provenance: 'pure',
  added: '2026-12-10',
});
