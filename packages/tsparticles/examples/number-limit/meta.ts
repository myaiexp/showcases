// tsparticles example: Particle limit
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particle limit',
  summary:
    'A limit stops the container from holding more than a set number of particles. In delete mode the oldest make room for new ones; in wait mode new ones are refused.',
  section: 'Particles',
  tags: ['number.limit.value', 'number.limit.mode', 'Container.particles.addParticle'],
  docs: ['repo/markdown/Options/Particles/Number.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
