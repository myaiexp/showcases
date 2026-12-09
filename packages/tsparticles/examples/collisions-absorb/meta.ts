// tsparticles example: Particles absorb each other
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: 'Particles absorb each other',
  summary:
    'In absorb mode the larger of two touching particles swallows the smaller, so the field coarsens into a few big ones.',
  section: 'Movement',
  tags: ['collisions.mode absorb', 'collisions.absorb.speed'],
  docs: ['repo/markdown/Options/Particles/Collisions.md'],
  provenance: 'pure',
  added: '2026-12-09',
});
