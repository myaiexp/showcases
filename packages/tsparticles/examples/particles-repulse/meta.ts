// tsparticles example: Particles push each other away
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particles push each other away',
  summary:
    'With the particle-to-particle repulse interaction on, each particle pushes others within distance away, which keeps the field evenly spread.',
  section: 'Movement',
  tags: ['particles.repulse', 'repulse.enabled', 'repulse.distance', 'repulse.factor'],
  docs: ['repo/markdown/Options/Particles/Repulse.md', 'repo/interactions/particles/repulse/README.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
