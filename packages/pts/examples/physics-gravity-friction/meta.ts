// pts example: Gravity And Friction
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Gravity And Friction',
  summary:
    'A World whose gravity is a Pt that turns round and round while Particles bounce off the walls. Sliders change the gravity strength, the World\'s friction and the damping applied on each bounce.',
  section: 'Physics',
  tags: ['World.gravity', 'World.friction', 'World.damping', 'Particle.size'],
  docs: ['repo/docs.md', 'repo/src/Physics.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
