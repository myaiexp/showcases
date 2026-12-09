// tsparticles example: Particle lifetimes
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particle lifetimes',
  summary:
    'Each particle waits for its delay, lives for its duration and then respawns, until count lives have passed. Staggered values make a field that appears and vanishes.',
  section: 'Particles',
  tags: ['particles.life', 'life.count', 'life.delay', 'life.duration'],
  docs: ['repo/markdown/Options/Particles/Life.md', 'repo/updaters/life/README.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
