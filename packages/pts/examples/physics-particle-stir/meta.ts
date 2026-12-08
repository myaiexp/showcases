// pts example: Particle Stir
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particle Stir',
  summary:
    'A World with gravity holds a hundred round Particles that collide with each other and the walls. The pointer hits every particle within reach with Particle.hit, stirring the pile; colour follows each particle\'s speed.',
  section: 'Physics',
  tags: ['World', 'World.update', 'Particle', 'Particle.hit', 'Particle.changed', 'World.drawParticles'],
  docs: ['repo/docs.md', 'repo/src/Physics.ts'],
  provenance: 'pure',
  added: '2026-12-08',
});
