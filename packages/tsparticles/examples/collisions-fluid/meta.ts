// tsparticles example: Fluid collisions
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Fluid collisions',
  summary:
    'Fluid mode replaces pairwise bounces with a neighbourhood solver. With gravity and a bouncing floor the particles pile into a pool that keeps its shape.',
  section: 'Movement',
  tags: [
    'collisions.mode fluid',
    'collisions.fluid.radius',
    'collisions.fluid.stiffness',
    'collisions.fluid.restDensity',
  ],
  docs: ['repo/markdown/Options/Particles/Collisions.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
